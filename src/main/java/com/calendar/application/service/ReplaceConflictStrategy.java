package com.calendar.application.service;

import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.Calendar;
import org.springframework.stereotype.Component;

@Component
public class ReplaceConflictStrategy implements ConflictStrategy {

    @Override
    public boolean supports(ConflictStrategyType type) {
        return type == ConflictStrategyType.REPLACE;
    }

    @Override
    public boolean resolve(Calendar cal, Appointment incoming) {
        cal.getAppointments().stream()
                .filter(x -> x.conflictsWith(incoming))
                .findFirst()
                .ifPresent(cal::removeAppointment);
        return true;
    }
}
