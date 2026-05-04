package com.calendar.infrastructure.scheduler;

import com.calendar.domain.ReminderObserver;
import com.calendar.domain.model.Reminder;
import com.calendar.domain.repository.ReminderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ReminderScheduler {

    private final ReminderRepository reminderRepository;
    private final List<ReminderObserver> observers;

    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void checkDueReminders() {
        LocalDateTime now = LocalDateTime.now();

        // Trigger all pending reminders whose time has already passed (up to 1 min in the future)
        LocalDateTime futureLimit = now.plusMinutes(1);

        List<Reminder> due = reminderRepository.findAllPending().stream()
                .filter(r -> {
                    LocalDateTime reminderTime = r.getReminderTime();
                    return reminderTime.isBefore(futureLimit);
                })
                .toList();

        for (Reminder reminder : due) {
            observers.forEach(o -> o.onReminderTriggered(reminder));
            reminder.trigger();
            reminderRepository.save(reminder);
        }
    }
}
