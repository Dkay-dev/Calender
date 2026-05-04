package com.calendar.application.service;

import com.calendar.application.AppointmentFactory;
import com.calendar.application.dto.AppointmentDTO;
import com.calendar.application.dto.CreateAppointmentRequest;
import com.calendar.application.mapper.AppointmentMapper;
import com.calendar.domain.exception.ConflictException;
import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.Calendar;
import com.calendar.domain.model.GroupMeeting;
import com.calendar.domain.model.User;
import com.calendar.domain.repository.AppointmentRepository;
import com.calendar.domain.repository.CalendarRepository;
import com.calendar.domain.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final CalendarRepository calendarRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final AppointmentMapper appointmentMapper;
    private final List<ConflictStrategy> strategies;

    @Transactional
    public AppointmentDTO addAppointment(CreateAppointmentRequest req,
                                         ConflictStrategyType strategyType,
                                         String creatorEmail) {
        Calendar calendar = calendarRepository.findById(req.getCalendarId())
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy calendar: " + req.getCalendarId()));

        // Lấy user tạo để gắn vào GroupMeeting
        User creator = (creatorEmail != null)
                ? userRepository.findByEmail(creatorEmail).orElse(null)
                : null;

        Appointment appointment = AppointmentFactory.create(req, creator);

        if (calendar.hasConflict(appointment)) {
            // Ghi lại trước khi strategy xóa khỏi in-memory list,
            // để có thể xóa hẳn khỏi DB sau khi resolve (Fix duplicate bug)
            List<Appointment> conflicting = calendar.getAppointments().stream()
                    .filter(a -> a.conflictsWith(appointment))
                    .toList();

            boolean resolved = findStrategy(strategyType).resolve(calendar, appointment);
            if (!resolved) {
                throw new ConflictException("Lịch bị trùng");
            }

            // Strategy chỉ xóa khỏi collection in-memory — phải xóa DB tường minh
            // vì Calendar.appointments không có orphanRemoval
            if (strategyType == ConflictStrategyType.REPLACE) {
                appointmentRepository.deleteAll(conflicting);
                appointmentRepository.flush();
            }
        }

        boolean added = calendar.addAppointment(appointment);
        if (!added) {
            throw new ConflictException("Lịch hẹn vẫn còn xung đột sau khi xử lý");
        }

        // Save directly to get the managed entity with the generated ID.
        // Calendar cascade does not reliably propagate the persisted reference back.
        Appointment saved = appointmentRepository.saveAndFlush(appointment);
        return appointmentMapper.toDTO(saved);
    }

    @Transactional(readOnly = true)
    public AppointmentDTO getAppointmentById(Long id) {
        return appointmentRepository.findById(id)
                .map(appointmentMapper::toDTO)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy appointment: " + id));
    }

    @Transactional
    public AppointmentDTO updateAppointment(Long id, CreateAppointmentRequest req) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy appointment: " + id));

        appointment.setName(req.getName());
        appointment.setLocation(req.getLocation());
        appointment.setStartTime(req.getStartTime());
        appointment.setEndTime(req.getEndTime());

        // Fix ❷: Kiểm tra conflict với các lịch KHÁC trong cùng calendar
        if (appointment.getCalendar() != null) {
            boolean hasConflict = appointment.getCalendar().getAppointments().stream()
                    .filter(a -> !a.getId().equals(id))
                    .anyMatch(a -> a.conflictsWith(appointment));
            if (hasConflict) {
                throw new ConflictException("Thời gian mới bị trùng với lịch hẹn khác");
            }
        }

        // Fix ❸: Cập nhật maxCapacity khi edit GroupMeeting
        if (appointment instanceof GroupMeeting meeting && req.getMaxCapacity() > 0) {
            int currentParticipants = meeting.getParticipants().size();
            if (req.getMaxCapacity() < currentParticipants) {
                throw new IllegalArgumentException(
                    "Số người tối đa không thể nhỏ hơn số người đã tham gia (" + currentParticipants + ")");
            }
            meeting.setMaxCapacity(req.getMaxCapacity());
        }

        return appointmentMapper.toDTO(appointmentRepository.save(appointment));
    }

    @Transactional
    public void deleteAppointment(Long id) {
        if (!appointmentRepository.existsById(id)) {
            throw new EntityNotFoundException("Không tìm thấy appointment: " + id);
        }
        appointmentRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getAppointments(String calendarId, LocalDateTime from, LocalDateTime to) {
        return fetchAppointments(calendarId, from, to).stream()
                .map(appointmentMapper::toDTO)
                .toList();
    }

    /**
     * Tìm GroupMeeting mở theo tên, thời lượng VÀ giờ bắt đầu chính xác.
     * Fix ❶: trước đây chỉ khớp tên + thời lượng nên có thể nhầm meeting khác ngày.
     */
    @Transactional(readOnly = true)
    public Optional<GroupMeeting> checkGroupMeeting(String name,
                                                     long durationMinutes,
                                                     LocalDateTime startTime) {
        return appointmentRepository.findOpenGroupMeetingsByName(name).stream()
                .filter(m -> Duration.between(m.getStartTime(), m.getEndTime()).toMinutes() == durationMinutes)
                .filter(m -> m.getStartTime().equals(startTime))
                .findFirst();
    }

    @Transactional
    public Long joinGroupMeeting(Long meetingId, Integer userId) {
        Appointment found = appointmentRepository.findById(meetingId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy meeting: " + meetingId));
        if (!(found instanceof GroupMeeting meeting)) {
            throw new IllegalArgumentException("Appointment " + meetingId + " không phải là GroupMeeting");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy user: " + userId));

        // Fix ❷: Chủ tổ chức không được tự tham gia cuộc họp của mình
        if (meeting.isCreatedBy(user)) {
            throw new IllegalArgumentException("Bạn không thể tham gia cuộc họp do chính mình tạo");
        }

        // Fix ❸: Chặn join trùng trước khi tạo bản sao vào calendar
        if (meeting.isParticipant(user)) {
            throw new IllegalArgumentException("Bạn đã là thành viên của cuộc họp này");
        }

        meeting.addParticipant(user);
        appointmentRepository.save(meeting);

        return copyMeetingToUserCalendar(meeting, user);
    }

    // ── private helpers ──────────────────────────────────────────────────────

    private ConflictStrategy findStrategy(ConflictStrategyType type) {
        return strategies.stream()
                .filter(s -> s.supports(type))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy strategy: " + type));
    }

    private List<Appointment> fetchAppointments(String calendarId, LocalDateTime from, LocalDateTime to) {
        if (calendarId != null && from != null && to != null) {
            return appointmentRepository.findByCalendar_CalendarId(calendarId).stream()
                    .filter(a -> !a.getStartTime().isBefore(from) && !a.getStartTime().isAfter(to))
                    .toList();
        }
        if (calendarId != null) {
            return appointmentRepository.findByCalendar_CalendarId(calendarId);
        }
        if (from != null && to != null) {
            return appointmentRepository.findByStartTimeBetween(from, to);
        }
        return appointmentRepository.findAll();
    }

    /** Tạo bản sao meeting vào calendar của người vừa tham gia */
    private Long copyMeetingToUserCalendar(GroupMeeting source, User user) {
        Calendar joinerCalendar = user.getCalendar();
        if (joinerCalendar == null) {
            return source.getId();
        }
        GroupMeeting copy = GroupMeeting.builder()
                .name(source.getName())
                .location(source.getLocation())
                .startTime(source.getStartTime())
                .endTime(source.getEndTime())
                .maxCapacity(source.getMaxCapacity())
                .participants(new ArrayList<>())
                .build();
        copy.setCalendar(joinerCalendar);
        return appointmentRepository.save(copy).getId();
    }
}
