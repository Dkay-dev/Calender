package com.calendar.presentation.controller;

import com.calendar.application.service.AppointmentService;
import com.calendar.application.service.UserService;
import com.calendar.domain.model.GroupMeeting;
import com.calendar.domain.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
public class GroupMeetingController {

    private final AppointmentService appointmentService;
    private final UserService userService;

    /**
     * Kiểm tra meeting tồn tại theo tên + thời lượng + giờ bắt đầu (Fix ❶).
     * Trả thêm isCreator và isAlreadyJoined để frontend hiển thị đúng trạng thái.
     */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkGroupMeeting(
            @RequestParam String calendarId,
            @RequestParam String name,
            @RequestParam long duration,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            Authentication authentication) {

        Optional<GroupMeeting> result = appointmentService.checkGroupMeeting(name, duration, startTime);

        if (result.isEmpty()) {
            return ResponseEntity.ok(Map.of("found", false));
        }

        GroupMeeting meeting = result.get();
        User currentUser = resolveCurrentUser(authentication);

        boolean isCreator    = currentUser != null && meeting.isCreatedBy(currentUser);
        boolean alreadyJoined = currentUser != null && meeting.isParticipant(currentUser);

        return ResponseEntity.ok(Map.of(
            "found",               true,
            "meetingId",           meeting.getId(),
            "meetingName",         meeting.getName(),
            "currentParticipants", meeting.getParticipants().size(),
            "maxCapacity",         meeting.getMaxCapacity(),
            "isFull",              meeting.isFull(),
            "isCreator",           isCreator,
            "isAlreadyJoined",     alreadyJoined
        ));
    }

    @PostMapping("/{meetingId}/join")
    public ResponseEntity<Map<String, Object>> joinMeeting(
            @PathVariable Long meetingId,
            Authentication authentication) {

        User user = userService.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalStateException("User không tồn tại"));

        Long copyId = appointmentService.joinGroupMeeting(meetingId, user.getUserId());
        return ResponseEntity.ok(Map.of(
            "success",       true,
            "message",       "Tham gia thành công",
            "appointmentId", copyId
        ));
    }

    private User resolveCurrentUser(Authentication authentication) {
        if (authentication == null) return null;
        return userService.findByEmail(authentication.getName()).orElse(null);
    }
}
