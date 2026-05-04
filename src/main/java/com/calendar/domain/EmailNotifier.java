package com.calendar.domain;

import com.calendar.domain.model.Reminder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class EmailNotifier implements ReminderObserver {

    @Override
    public void onReminderTriggered(Reminder reminder) {
        log.info("EMAIL: Reminder [{}] for [{}]",
                reminder.getMessage(),
                reminder.getAppointment().getName());
    }
}
