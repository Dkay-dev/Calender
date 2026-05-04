package com.calendar.presentation.controller;

import com.calendar.application.service.CalendarService;
import com.calendar.domain.model.Calendar;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/calendars")
@RequiredArgsConstructor
public class CalendarController {

    private final CalendarService calendarService;

    @PostMapping
    public ResponseEntity<Map<String, String>> createCalendar(@RequestBody Map<String, String> body) {
        Calendar calendar = calendarService.getOrCreateCalendar(body.get("ownerEmail"), body.get("ownerName"));
        return ResponseEntity.ok(Map.of(
            "calendarId", calendar.getCalendarId(),
            "ownerName", calendar.getOwner().getName(),
            "ownerEmail", calendar.getOwner().getEmail()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getCalendar(@PathVariable String id) {
        Calendar calendar = calendarService.getCalendarById(id);
        return ResponseEntity.ok(Map.of(
            "calendarId", calendar.getCalendarId(),
            "ownerName", calendar.getOwner().getName(),
            "ownerEmail", calendar.getOwner().getEmail(),
            "appointmentCount", calendar.getAppointments().size()
        ));
    }
}
