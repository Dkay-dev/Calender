package com.calendar.application.service;

import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.Calendar;

public interface ConflictStrategy {

    boolean supports(ConflictStrategyType type);

    boolean resolve(Calendar cal, Appointment incoming);
}
