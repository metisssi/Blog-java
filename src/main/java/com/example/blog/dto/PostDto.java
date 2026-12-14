package com.example.blog.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record PostDto(
        UUID id,
        String title,
        String content,
        UUID authorId,
        String authorUsername,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
