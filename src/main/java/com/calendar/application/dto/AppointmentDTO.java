package com.calendar.application.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AppointmentDTO {

    private Long id;
    private String name;
    private String location;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String type;
    private String calendarId;
    private String duration;
    private Integer maxCapacity;
}
