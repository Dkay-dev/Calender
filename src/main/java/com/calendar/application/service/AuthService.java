package com.calendar.application.service;

import com.calendar.application.dto.auth.AuthResponse;
import com.calendar.domain.model.Calendar;
import com.calendar.domain.model.User;
import com.calendar.domain.repository.CalendarRepository;
import com.calendar.domain.repository.UserRepository;
import com.calendar.infrastructure.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CalendarRepository calendarRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(String name, String email, String password) {
        return userRepository.findByEmail(email)
                .map(existing -> activateExistingAccount(existing, name, password))
                .orElseGet(() -> createNewAccount(name, email, password));
    }

    @Transactional
    public AuthResponse login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Email hoặc mật khẩu không đúng"));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Email hoặc mật khẩu không đúng");
        }
        return buildAuthResponse(user, findOrCreateCalendar(user));
    }

    // Allow setting a password on accounts that were created before auth was introduced
    private AuthResponse activateExistingAccount(User existing, String name, String password) {
        if (existing.getPasswordHash() != null) {
            throw new IllegalArgumentException("Email này đã được sử dụng");
        }
        existing.setPasswordHash(passwordEncoder.encode(password));
        if (name != null && !name.isBlank()) {
            existing.setName(name);
        }
        userRepository.save(existing);
        return buildAuthResponse(existing, findOrCreateCalendar(existing));
    }

    private AuthResponse createNewAccount(String name, String email, String password) {
        User user = userRepository.save(User.builder()
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .build());
        Calendar calendar = calendarRepository.save(newCalendarFor(user));
        return buildAuthResponse(user, calendar);
    }

    private Calendar findOrCreateCalendar(User user) {
        return calendarRepository.findByOwner(user)
                .orElseGet(() -> calendarRepository.save(newCalendarFor(user)));
    }

    private Calendar newCalendarFor(User owner) {
        return Calendar.builder()
                .calendarId(UUID.randomUUID().toString())
                .owner(owner)
                .build();
    }

    private AuthResponse buildAuthResponse(User user, Calendar calendar) {
        return new AuthResponse(
                jwtUtil.generate(user.getEmail()),
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                calendar.getCalendarId()
        );
    }
}
