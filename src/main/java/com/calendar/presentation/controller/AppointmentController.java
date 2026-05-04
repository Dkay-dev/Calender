package com.calendar.presentation.controller;

import com.calendar.application.dto.AppointmentDTO;
import com.calendar.application.dto.CreateAppointmentRequest;
import com.calendar.application.dto.ReminderDTO;
import com.calendar.application.dto.ReminderRequest;
import com.calendar.application.service.AppointmentService;
import com.calendar.application.service.ConflictStrategyType;
import com.calendar.application.service.ReminderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final ReminderService reminderService;

    @PostMapping
    public ResponseEntity<AppointmentDTO> addAppointment(
            @RequestParam(defaultValue = "SKIP") String strategy,
            @RequestBody @Valid CreateAppointmentRequest req,
            Authentication authentication) {
        ConflictStrategyType strategyType = ConflictStrategyType.valueOf(strategy.toUpperCase());
        String creatorEmail = authentication != null ? authentication.getName() : null;
        return ResponseEntity.status(201)
                .body(appointmentService.addAppointment(req, strategyType, creatorEmail));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentDTO> getAppointment(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentDTO> updateAppointment(
            @PathVariable Long id,
            @RequestBody @Valid CreateAppointmentRequest req) {
        return ResponseEntity.ok(appointmentService.updateAppointment(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAppointment(@PathVariable Long id) {
        appointmentService.deleteAppointment(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public List<AppointmentDTO> getAppointments(
            @RequestParam(required = false) String calendarId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return appointmentService.getAppointments(calendarId, from, to);
    }

    @GetMapping("/{id}/reminders")
    public List<ReminderDTO> getReminders(@PathVariable Long id) {
        return reminderService.getRemindersForAppointment(id);
    }

    @PostMapping("/{id}/reminder")
    public ResponseEntity<ReminderDTO> addReminder(
            @PathVariable Long id,
            @RequestBody @Valid ReminderRequest req) {
        return ResponseEntity.status(201).body(reminderService.addReminder(id, req));
    }
}
