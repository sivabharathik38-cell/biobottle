package com.biobottle.controller;

import com.biobottle.entity.PlantUpload;
import com.biobottle.service.UploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    private final UploadService uploadService;
    private static final String UPLOAD_DIR = "uploads";

    @Autowired
    public UploadController(UploadService uploadService) {
        this.uploadService = uploadService;
    }

    @PostMapping
    public ResponseEntity<?> uploadProof(
            Principal principal,
            @RequestParam("bottleId") Long bottleId,
            @RequestParam("notes") String notes,
            @RequestParam("file") MultipartFile file
    ) {
        if (file.isEmpty()) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Please upload a valid image file");
            return new ResponseEntity<>(err, HttpStatus.BAD_REQUEST);
        }

        try {
            // Ensure target folder exists
            File directory = new File(UPLOAD_DIR);
            if (!directory.exists()) {
                directory.mkdirs();
            }

            // Create unique file name
            String originalFileName = file.getOriginalFilename();
            String cleanFileName = originalFileName != null ? originalFileName.replaceAll("[^a-zA-Z0-9\\.\\-_]", "_") : "upload.jpg";
            String newFileName = System.currentTimeMillis() + "_" + cleanFileName;
            
            Path filePath = Paths.get(UPLOAD_DIR, newFileName);
            Files.write(filePath, file.getBytes());

            // Build relative web path for UI
            String relativeUrl = "/uploads/" + newFileName;

            // Save to DB
            PlantUpload savedUpload = uploadService.saveUpload(principal.getName(), bottleId, relativeUrl, notes);
            return ResponseEntity.ok(savedUpload);

        } catch (IOException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Failed to write file to disk: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/user")
    public ResponseEntity<List<PlantUpload>> getUserUploads(Principal principal) {
        return ResponseEntity.ok(uploadService.getUserUploads(principal.getName()));
    }
}
