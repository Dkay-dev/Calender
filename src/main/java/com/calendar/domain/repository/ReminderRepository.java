package com.calendar.domain.repository;

import com.calendar.domain.model.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ReminderRepository extends JpaRepository<Reminder, Integer> {

    List<Reminder> findByAppointment_Id(Long id);

    @Query("SELECT r FROM Reminder r JOIN FETCH r.appointment WHERE r.isTriggered = false")
    List<Reminder> findAllPending();

    List<Reminder> findByIsTriggeredTrue();

    @Query("SELECT r FROM Reminder r JOIN FETCH r.appointment a WHERE r.isTriggered = true AND a.calendar.calendarId = :calendarId")
    List<Reminder> findTriggeredByCalendarId(@Param("calendarId") String calendarId);

    @Query("SELECT r FROM Reminder r JOIN FETCH r.appointment a WHERE a.calendar.calendarId = :calendarId")
    List<Reminder> findByCalendarId(@Param("calendarId") String calendarId);
}
