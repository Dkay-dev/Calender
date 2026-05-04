package com.calendar.application.service;

import com.calendar.domain.model.Calendar;
import com.calendar.domain.model.User;
import com.calendar.domain.repository.CalendarRepository;
import com.calendar.domain.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CalendarService {

    private final CalendarRepository calendarRepository;
    private final UserRepository userRepository;

    @Transactional
    public Calendar getOrCreateCalendar(String email, String name) {
        return userRepository.findByEmail(email)
                .map(user -> calendarRepository.findByOwner(user)
                        .orElseGet(() -> calendarRepository.save(
                                Calendar.builder().calendarId(UUID.randomUUID().toString()).owner(user).build())))
                .orElseGet(() -> {
                    User user = userRepository.save(User.builder().name(name).email(email).build());
                    return calendarRepository.save(
                            Calendar.builder().calendarId(UUID.randomUUID().toString()).owner(user).build());
                });
    }

    @Transactional(readOnly = true)
    public Calendar getCalendarById(String id) {
        return calendarRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy calendar: " + id));
    }
}
