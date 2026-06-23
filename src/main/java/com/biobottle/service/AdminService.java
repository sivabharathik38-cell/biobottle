package com.biobottle.service;

import com.biobottle.dto.AdminDashboardResponse;
import com.biobottle.entity.PlantUpload;
import com.biobottle.entity.User;
import com.biobottle.exception.BadRequestException;
import com.biobottle.exception.ResourceNotFoundException;
import com.biobottle.repository.PlantUploadRepository;
import com.biobottle.repository.ScanRepository;
import com.biobottle.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ScanRepository scanRepository;
    private final PlantUploadRepository plantUploadRepository;

    @Autowired
    public AdminService(
            UserRepository userRepository,
            ScanRepository scanRepository,
            PlantUploadRepository plantUploadRepository
    ) {
        this.userRepository = userRepository;
        this.scanRepository = scanRepository;
        this.plantUploadRepository = plantUploadRepository;
    }

    public AdminDashboardResponse getDashboardStats() {
        AdminDashboardResponse stats = new AdminDashboardResponse();
        
        long usersCount = userRepository.count();
        long scansCount = scanRepository.count();
        long plantsCount = plantUploadRepository.countByStatus("VERIFIED");
        
        // 12 scans corresponds to 25kg plastic saved (multiplier ~ 2.083)
        double plasticSaved = scansCount * 2.083;
        // 8 plants corresponds to 18kg CO2 reduced (multiplier ~ 2.25)
        double co2Reduced = plantsCount * 2.25;

        stats.setTotalUsers(usersCount);
        stats.setTotalScans(scansCount);
        stats.setTotalPlants(plantsCount);
        stats.setPlasticSaved(Math.round(plasticSaved * 10.0) / 10.0);
        stats.setCo2Reduced(Math.round(co2Reduced * 10.0) / 10.0);

        // Fetch recent 5 users
        List<User> users = userRepository.findAll();
        List<AdminDashboardResponse.UserSummary> recentUsers = users.stream()
                .sorted((u1, u2) -> u2.getCreatedAt().compareTo(u1.getCreatedAt()))
                .limit(5)
                .map(u -> new AdminDashboardResponse.UserSummary(u.getId(), u.getFullname(), u.getEmail(), u.getEcoPoints(), u.getCreatedAt()))
                .collect(Collectors.toList());
        stats.setRecentUsers(recentUsers);

        // Fetch top 5 active users by eco points
        List<AdminDashboardResponse.UserSummary> topUsers = users.stream()
                .sorted((u1, u2) -> Integer.compare(u2.getEcoPoints(), u1.getEcoPoints()))
                .limit(5)
                .map(u -> new AdminDashboardResponse.UserSummary(u.getId(), u.getFullname(), u.getEmail(), u.getEcoPoints(), u.getCreatedAt()))
                .collect(Collectors.toList());
        stats.setTopActiveUsers(topUsers);

        // Fetch recent 5 uploads
        List<PlantUpload> uploads = plantUploadRepository.findAllByOrderByUploadedAtDesc();
        List<AdminDashboardResponse.UploadSummary> recentUploads = uploads.stream()
                .limit(5)
                .map(up -> new AdminDashboardResponse.UploadSummary(
                        up.getId(),
                        up.getUser().getFullname(),
                        up.getBottle().getPlantName(),
                        up.getImageUrl(),
                        up.getNotes(),
                        up.getStatus(),
                        up.getUploadedAt()
                ))
                .collect(Collectors.toList());
        stats.setRecentUploads(recentUploads);

        return stats;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<PlantUpload> getAllUploads() {
        return plantUploadRepository.findAllByOrderByUploadedAtDesc();
    }

    @Transactional
    public PlantUpload verifyUpload(Long uploadId, String status) {
        if (!status.equals("VERIFIED") && !status.equals("REJECTED")) {
            throw new BadRequestException("Invalid status value! Must be 'VERIFIED' or 'REJECTED'");
        }

        PlantUpload upload = plantUploadRepository.findById(uploadId)
                .orElseThrow(() -> new ResourceNotFoundException("Upload not found with ID: " + uploadId));

        if (!upload.getStatus().equals("PENDING")) {
            throw new BadRequestException("Upload has already been verified/rejected. Current status: " + upload.getStatus());
        }

        upload.setStatus(status);
        
        if (status.equals("VERIFIED")) {
            // Reward user with 50 points on verification
            User user = upload.getUser();
            user.setEcoPoints(user.getEcoPoints() + 50);
            userRepository.save(user);
        }

        return plantUploadRepository.save(upload);
    }
}
