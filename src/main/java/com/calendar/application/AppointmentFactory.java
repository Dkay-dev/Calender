package com.calendar.application;

import com.calendar.application.dto.AppointmentType;
import com.calendar.application.dto.CreateAppointmentRequest;
import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.GroupMeeting;
import com.calendar.domain.model.User;

import java.util.ArrayList;

public final class AppointmentFactory {

    private AppointmentFactory() {}

    public static Appointment create(CreateAppointmentRequest req, User creator) {
        if (AppointmentType.GROUP == req.getType()) {
            return GroupMeeting.builder()
                    .name(req.getName())
                    .location(req.getLocation())
                    .startTime(req.getStartTime())
                    .endTime(req.getEndTime())
                    .maxCapacity(req.getMaxCapacity())
                    .creator(creator)
                    .participants(new ArrayList<>())
                    .build();
        }
        return Appointment.builder()
                .name(req.getName())
                .location(req.getLocation())
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .build();
    }
}
