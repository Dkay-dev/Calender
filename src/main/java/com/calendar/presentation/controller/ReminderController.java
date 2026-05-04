package com.calendar.presentation.controller;

import com.calendar.application.dto.ReminderDTO;
import com.calendar.application.service.ReminderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reminders")
@RequiredArgsConstructor
public class ReminderController {

    private final ReminderService reminderService;

    @GetMapping("/triggered")
    public List<ReminderDTO> getTriggeredReminders(@RequestParam String calendarId) {
        return reminderService.getTriggeredReminders(calendarId);
    }

    @GetMapping
    public List<ReminderDTO> getRemindersForCalendar(@RequestParam String calendarId) {
        return reminderService.getRemindersForCalendar(calendarId);
    }
}
