package com.biobottle.controller;

import com.biobottle.dto.AdminDashboardResponse;
import com.biobottle.entity.PlantUpload;
import com.biobottle.entity.User;
import com.biobottle.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    @Autowired
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/uploads")
    public ResponseEntity<List<PlantUpload>> getAllUploads() {
        return ResponseEntity.ok(adminService.getAllUploads());
    }

    @PutMapping("/verify/{id}")
    public ResponseEntity<PlantUpload> verifyUpload(
            @PathVariable Long id,
            @RequestParam("status") String status
    ) {
        return ResponseEntity.ok(adminService.verifyUpload(id, status));
    }
}
