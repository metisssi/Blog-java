package com.example.blog.dto;

import com.example.blog.entities.Role;

import java.time.LocalDateTime;
import java.util.UUID;

public record AdminUserDto(
        UUID id,
        String username,
        String email,
        Role role,
        LocalDateTime createdAt
) {
}
