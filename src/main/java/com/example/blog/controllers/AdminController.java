package com.example.blog.controllers;

import com.example.blog.dto.AdminUserDto;
import com.example.blog.dto.UpdateRoleRequest;
import com.example.blog.services.AdminUserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin/users")
public class AdminController {

    private final AdminUserService adminUserService;

    public AdminController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public List<AdminUserDto> list() {
        return adminUserService.list();
    }

    @PutMapping("/{id}/role")
    public AdminUserDto changeRole(@PathVariable UUID id,
                                   @Valid @RequestBody UpdateRoleRequest request,
                                   Authentication authentication) {
        return adminUserService.changeRole(id, request.role(), authentication.getName());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication authentication) {
        adminUserService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
