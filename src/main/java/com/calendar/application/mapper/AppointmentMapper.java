package com.calendar.application.mapper;

import com.calendar.application.dto.AppointmentDTO;
import com.calendar.application.dto.CreateAppointmentRequest;
import com.calendar.domain.model.Appointment;
import com.calendar.domain.model.GroupMeeting;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AppointmentMapper {

    @Mapping(target = "duration",
             expression = "java(a.getDuration().toMinutes() + \" phút\")")
    @Mapping(target = "type",
             expression = "java(a instanceof com.calendar.domain.model.GroupMeeting ? \"GROUP\" : \"NORMAL\")")
    @Mapping(target = "calendarId", source = "calendar.calendarId")
    @Mapping(target = "maxCapacity",
             expression = "java(a instanceof com.calendar.domain.model.GroupMeeting gm ? gm.getMaxCapacity() : null)")
    AppointmentDTO toDTO(Appointment a);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "calendar", ignore = true)
    Appointment toDomain(CreateAppointmentRequest req);
}
