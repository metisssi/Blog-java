package com.example.blog.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentDto(
        UUID id,
        String content,
        UUID authorId,
        String authorUsername,
        UUID postId,
        LocalDateTime createdAt
) {
}
