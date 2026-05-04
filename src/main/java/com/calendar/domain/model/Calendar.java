package com.calendar.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.time.Duration;
import java.util.UUID;

@Entity
@Table(name = "calendars")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Calendar {

    @Id
    private String calendarId;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User owner;

    @OneToMany(mappedBy = "calendar", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @BatchSize(size = 25)
    @Builder.Default
    private List<Appointment> appointments = new ArrayList<>();

    @PrePersist
    private void generateId() {
        if (calendarId == null) {
            calendarId = UUID.randomUUID().toString();
        }
    }

    public boolean addAppointment(Appointment a) {
        if (hasConflict(a)) {
            return false;
        }
        appointments.add(a);
        a.setCalendar(this);
        return true;
    }

    public void removeAppointment(Appointment a) {
        appointments.remove(a);
    }

    public boolean hasConflict(Appointment a) {
        return appointments.stream().anyMatch(x -> x.conflictsWith(a));
    }

    public Optional<GroupMeeting> findGroupMeeting(String name, Duration dur) {
        return appointments.stream()
            .filter(x -> x instanceof GroupMeeting && x.getName().equals(name) && x.getDuration().equals(dur))
            .map(x -> (GroupMeeting) x)
            .findFirst();
    }

    public List<Appointment> getAppointments() {
        return Collections.unmodifiableList(appointments);
    }
}
