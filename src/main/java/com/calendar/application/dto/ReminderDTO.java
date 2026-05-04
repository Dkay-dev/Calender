package com.calendar.application.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ReminderDTO {
    private Integer reminderId;
    private String message;
    private int timeBefore;
    private Long appointmentId;
    private String appointmentName;
    private LocalDateTime appointmentStartTime;
    private boolean triggered;
}
