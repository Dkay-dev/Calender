package com.calendar.application.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReminderRequest {

    @Min(1)
    private int timeBefore;

    @NotBlank
    private String message;
}
