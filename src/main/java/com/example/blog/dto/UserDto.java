package com.example.blog.dto;

import com.example.blog.entities.Role;

import java.util.UUID;

public record UserDto(
        UUID id,
        String username,
        String email,
        Role role
) {
}
