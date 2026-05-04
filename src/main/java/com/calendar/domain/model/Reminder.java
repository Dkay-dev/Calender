package com.calendar.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "reminders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Reminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer reminderId;

    private int timeBefore;

    @Column(columnDefinition = "nvarchar(500)")
    private String message;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Column(columnDefinition = "bit default 0")
    private boolean isTriggered;

    public LocalDateTime getReminderTime() {
        return appointment.getStartTime().minusMinutes(timeBefore);
    }

    public void trigger() {
        isTriggered = true;
    }

    public void cancel() {
        isTriggered = false;
    }
}
