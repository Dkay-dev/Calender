package com.calendar.domain.repository;

import com.calendar.domain.model.Calendar;
import com.calendar.domain.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CalendarRepository extends JpaRepository<Calendar, String> {
    Optional<Calendar> findByOwner(User owner);

    @Override
    @EntityGraph(attributePaths = "appointments")
    Optional<Calendar> findById(String calendarId);
}
