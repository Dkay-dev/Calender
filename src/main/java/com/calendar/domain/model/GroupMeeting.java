package com.calendar.domain.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@DiscriminatorValue("GROUP")
@Data
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
public class GroupMeeting extends Appointment {

    private int maxCapacity;

    // Người tạo cuộc họp — dùng để chặn chủ tổ chức tự tham gia
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id")
    @ToString.Exclude
    private User creator;

    @ManyToMany
    @JoinTable(
        name = "group_meeting_participants",
        joinColumns = @JoinColumn(name = "appointment_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    @Builder.Default
    private List<User> participants = new ArrayList<>();

    public void addParticipant(User u) {
        if (isFull()) {
            throw new IllegalStateException("Cuộc họp đã đầy chỗ");
        }
        if (!isParticipant(u)) {
            participants.add(u);
        }
    }

    public boolean isParticipant(User u) {
        return participants.stream()
                .anyMatch(p -> p.getUserId().equals(u.getUserId()));
    }

    public boolean isCreatedBy(User u) {
        return creator != null && creator.getUserId().equals(u.getUserId());
    }

    public boolean isFull() {
        return participants.size() >= maxCapacity;
    }

    public List<User> getParticipants() {
        return Collections.unmodifiableList(participants);
    }

    @Override
    public boolean hasSameInfo(Appointment a) {
        if (a instanceof GroupMeeting gm) {
            return super.hasSameInfo(a) && participants.equals(gm.participants);
        }
        return false;
    }
}
