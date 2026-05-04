package com.calendar.domain.repository;

import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.GroupMeeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByCalendar_CalendarId(String calendarId);

    List<Appointment> findByStartTimeBetween(LocalDateTime from, LocalDateTime to);

    @Query("SELECT m FROM GroupMeeting m WHERE m.name = :name AND SIZE(m.participants) < m.maxCapacity ORDER BY m.id ASC")
    List<GroupMeeting> findOpenGroupMeetingsByName(@Param("name") String name);
}
