package com.calendar.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer userId;

    @Column(columnDefinition = "nvarchar(255)")
    private String name;

    @Column(unique = true, columnDefinition = "nvarchar(255)")
    private String email;

    @Column(columnDefinition = "nvarchar(255)")
    private String passwordHash;

    @OneToOne(mappedBy = "owner", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Calendar calendar;

    public String getDetails() {
        return userId + ":" + name + ":" + email;
    }
}
