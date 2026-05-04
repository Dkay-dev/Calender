package com.calendar.domain.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "appointments")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "type", discriminatorType = DiscriminatorType.STRING)
@DiscriminatorValue("NORMAL")
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "nvarchar(255)")
    private String name;

    @Column(columnDefinition = "nvarchar(500)")
    private String location;

    @Column
    private LocalDateTime startTime;

    @Column
    private LocalDateTime endTime;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "calendar_id")
    private Calendar calendar;

    @OneToMany(mappedBy = "appointment", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<Reminder> reminders = new ArrayList<>();

    @Transient
    public Duration getDuration() {
        return Duration.between(startTime, endTime);
    }

    public boolean isValid() {
        return name != null && !name.isBlank() && getDuration().toMinutes() > 0;
    }

    public boolean conflictsWith(Appointment a) {
        return startTime.isBefore(a.endTime) && endTime.isAfter(a.startTime);
    }

    public boolean hasSameInfo(Appointment a) {
        return name.equals(a.name) && startTime.equals(a.startTime) && endTime.equals(a.endTime);
    }
}
