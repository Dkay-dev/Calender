package com.calendar.application.service;

import com.calendar.application.dto.ReminderDTO;
import com.calendar.application.dto.ReminderRequest;
import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.Reminder;
import com.calendar.domain.repository.AppointmentRepository;
import com.calendar.domain.repository.ReminderRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional
    public ReminderDTO addReminder(Long appointmentId, ReminderRequest req) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy appointment: " + appointmentId));

        Reminder reminder = Reminder.builder()
                .timeBefore(req.getTimeBefore())
                .message(req.getMessage())
                .appointment(appointment)
                .isTriggered(false)
                .build();

        return toDTO(reminderRepository.save(reminder));
    }

    @Transactional(readOnly = true)
    public List<ReminderDTO> getTriggeredReminders(String calendarId) {
        return reminderRepository.findTriggeredByCalendarId(calendarId).stream()
                .map(this::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderDTO> getRemindersForAppointment(Long appointmentId) {
        return reminderRepository.findByAppointment_Id(appointmentId).stream()
                .map(this::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderDTO> getRemindersForCalendar(String calendarId) {
        return reminderRepository.findByCalendarId(calendarId).stream()
                .map(this::toDTO)
                .toList();
    }

    private ReminderDTO toDTO(Reminder r) {
        return ReminderDTO.builder()
                .reminderId(r.getReminderId())
                .message(r.getMessage())
                .timeBefore(r.getTimeBefore())
                .appointmentId(r.getAppointment().getId())
                .appointmentName(r.getAppointment().getName())
                .appointmentStartTime(r.getAppointment().getStartTime())
                .triggered(r.isTriggered())
                .build();
    }
}
