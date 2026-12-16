package com.example.blog.services;

import com.example.blog.dto.CommentDto;
import com.example.blog.dto.CreateCommentRequest;
import com.example.blog.entities.Comment;
import com.example.blog.entities.Post;
import com.example.blog.entities.User;
import com.example.blog.exceptions.ForbiddenException;
import com.example.blog.exceptions.ResourceNotFoundException;
import com.example.blog.mappers.CommentMapper;
import com.example.blog.repositories.CommentRepository;
import com.example.blog.repositories.PostRepository;
import com.example.blog.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final CommentMapper commentMapper;

    public CommentService(CommentRepository commentRepository,
                          PostRepository postRepository,
                          UserRepository userRepository,
                          CommentMapper commentMapper) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.commentMapper = commentMapper;
    }

    @Transactional
    public CommentDto create(UUID postId, String username, CreateCommentRequest request) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found"));

        Comment comment = new Comment();
        comment.setContent(request.content());
        comment.setPost(post);
        comment.setAuthor(author);

        return commentMapper.toDto(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<CommentDto> list(UUID postId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post not found");
        }
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(commentMapper::toDto)
                .toList();
    }

    @Transactional
    public void delete(UUID commentId, String username, boolean admin) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));

        boolean commentAuthor = comment.getAuthor().getUsername().equals(username);
        boolean postAuthor = comment.getPost().getAuthor().getUsername().equals(username);

        if (!admin && !commentAuthor && !postAuthor) {
            throw new ForbiddenException("You cannot delete this comment");
        }
        commentRepository.delete(comment);
    }
}
