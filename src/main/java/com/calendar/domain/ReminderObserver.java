package com.calendar.domain;

import com.calendar.domain.model.Reminder;

public interface ReminderObserver {

    void onReminderTriggered(Reminder reminder);
}
