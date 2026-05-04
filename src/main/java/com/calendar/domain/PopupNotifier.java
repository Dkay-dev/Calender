package com.calendar.domain;

import com.calendar.domain.model.Reminder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class PopupNotifier implements ReminderObserver {

    @Override
    public void onReminderTriggered(Reminder reminder) {
        log.info("POPUP: {} minutes left for [{}]",
                reminder.getTimeBefore(),
                reminder.getAppointment().getName());
    }
}
