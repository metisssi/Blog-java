package com.example.blog.mappers;

import com.example.blog.dto.CommentDto;
import com.example.blog.entities.Comment;
import org.springframework.stereotype.Component;

@Component
public class CommentMapper {

    public CommentDto toDto(Comment comment) {
        return new CommentDto(
                comment.getId(),
                comment.getContent(),
                comment.getAuthor().getId(),
                comment.getAuthor().getUsername(),
                comment.getPost().getId(),
                comment.getCreatedAt()
        );
    }
}
