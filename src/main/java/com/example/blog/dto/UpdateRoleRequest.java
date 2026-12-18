package com.example.blog.dto;

import com.example.blog.entities.Role;
import jakarta.validation.constraints.NotNull;

public record UpdateRoleRequest(@NotNull Role role) {
}
