package com.calendar.application.service;

import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.Calendar;
import org.springframework.stereotype.Component;

@Component
public class SkipConflictStrategy implements ConflictStrategy {

    @Override
    public boolean supports(ConflictStrategyType type) {
        return type == ConflictStrategyType.SKIP;
    }

    @Override
    public boolean resolve(Calendar cal, Appointment incoming) {
        return false;
    }
}
