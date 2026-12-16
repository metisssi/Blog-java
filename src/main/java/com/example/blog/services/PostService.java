package com.example.blog.services;

import com.example.blog.dto.CreatePostRequest;
import com.example.blog.dto.PostDto;
import com.example.blog.dto.UpdatePostRequest;
import com.example.blog.entities.Post;
import com.example.blog.entities.User;
import com.example.blog.exceptions.ForbiddenException;
import com.example.blog.exceptions.ResourceNotFoundException;
import com.example.blog.mappers.PostMapper;
import com.example.blog.repositories.PostRepository;
import com.example.blog.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final PostMapper postMapper;

    public PostService(PostRepository postRepository,
                       UserRepository userRepository,
                       PostMapper postMapper) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.postMapper = postMapper;
    }

    @Transactional
    public PostDto create(String username, CreatePostRequest request) {
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found"));

        Post post = new Post();
        post.setTitle(request.title());
        post.setContent(request.content());
        post.setAuthor(author);

        return postMapper.toDto(postRepository.save(post));
    }

    @Transactional(readOnly = true)
    public List<PostDto> list() {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(postMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PostDto get(UUID id) {
        return postMapper.toDto(findPost(id));
    }

    @Transactional
    public PostDto update(UUID id, String username, boolean admin, UpdatePostRequest request) {
        Post post = findPost(id);
        checkOwnerOrAdmin(post, username, admin);

        post.setTitle(request.title());
        post.setContent(request.content());
        return postMapper.toDto(postRepository.save(post));
    }

    @Transactional
    public void delete(UUID id, String username, boolean admin) {
        Post post = findPost(id);
        checkOwnerOrAdmin(post, username, admin);

        postRepository.delete(post);
    }

    private Post findPost(UUID id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
    }

    private void checkOwnerOrAdmin(Post post, String username, boolean admin) {
        if (!admin && !post.getAuthor().getUsername().equals(username)) {
            throw new ForbiddenException("You can change only your own posts");
        }
    }
}
