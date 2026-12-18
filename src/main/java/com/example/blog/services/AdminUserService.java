package com.example.blog.services;

import com.example.blog.dto.AdminUserDto;
import com.example.blog.entities.Role;
import com.example.blog.entities.User;
import com.example.blog.exceptions.ResourceNotFoundException;
import com.example.blog.mappers.UserMapper;
import com.example.blog.repositories.CommentRepository;
import com.example.blog.repositories.PostRepository;
import com.example.blog.repositories.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserMapper userMapper;

    public AdminUserService(UserRepository userRepository,
                            PostRepository postRepository,
                            CommentRepository commentRepository,
                            UserMapper userMapper) {
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public List<AdminUserDto> list() {
        return userRepository.findAll(Sort.by("createdAt")).stream()
                .map(userMapper::toAdminDto)
                .toList();
    }

    @Transactional
    public AdminUserDto changeRole(UUID id, Role role, String currentUsername) {
        User user = findUser(id);
        if (user.getUsername().equals(currentUsername)) {
            throw new IllegalArgumentException("You cannot change your own role");
        }
        user.setRole(role);
        return userMapper.toAdminDto(userRepository.save(user));
    }

    @Transactional
    public void delete(UUID id, String currentUsername) {
        User user = findUser(id);
        if (user.getUsername().equals(currentUsername)) {
            throw new IllegalArgumentException("You cannot delete your own account");
        }
        commentRepository.deleteByAuthorId(id);
        postRepository.deleteByAuthorId(id);
        userRepository.delete(user);
    }

    private User findUser(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
