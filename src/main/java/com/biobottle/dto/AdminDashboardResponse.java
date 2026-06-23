package com.biobottle.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminDashboardResponse {

    private long totalUsers;
    private long totalScans;
    private long totalPlants;
    private double plasticSaved; // in KG
    private double co2Reduced; // in KG
    private List<UserSummary> recentUsers;
    private List<UploadSummary> recentUploads;
    private List<UserSummary> topActiveUsers;

    public AdminDashboardResponse() {}

    // Getters and Setters
    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalScans() {
        return totalScans;
    }

    public void setTotalScans(long totalScans) {
        this.totalScans = totalScans;
    }

    public long getTotalPlants() {
        return totalPlants;
    }

    public void setTotalPlants(long totalPlants) {
        this.totalPlants = totalPlants;
    }

    public double getPlasticSaved() {
        return plasticSaved;
    }

    public void setPlasticSaved(double plasticSaved) {
        this.plasticSaved = plasticSaved;
    }

    public double getCo2Reduced() {
        return co2Reduced;
    }

    public void setCo2Reduced(double co2Reduced) {
        this.co2Reduced = co2Reduced;
    }

    public List<UserSummary> getRecentUsers() {
        return recentUsers;
    }

    public void setRecentUsers(List<UserSummary> recentUsers) {
        this.recentUsers = recentUsers;
    }

    public List<UploadSummary> getRecentUploads() {
        return recentUploads;
    }

    public void setRecentUploads(List<UploadSummary> recentUploads) {
        this.recentUploads = recentUploads;
    }

    public List<UserSummary> getTopActiveUsers() {
        return topActiveUsers;
    }

    public void setTopActiveUsers(List<UserSummary> topActiveUsers) {
        this.topActiveUsers = topActiveUsers;
    }

    // Helper classes for clean JSON serialization without circular references
    public static class UserSummary {
        private Long id;
        private String fullname;
        private String email;
        private int ecoPoints;
        private LocalDateTime createdAt;

        public UserSummary(Long id, String fullname, String email, int ecoPoints, LocalDateTime createdAt) {
            this.id = id;
            this.fullname = fullname;
            this.email = email;
            this.ecoPoints = ecoPoints;
            this.createdAt = createdAt;
        }

        // Getters and Setters
        public Long getId() { return id; }
        public String getFullname() { return fullname; }
        public String getEmail() { return email; }
        public int getEcoPoints() { return ecoPoints; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }

    public static class UploadSummary {
        private Long id;
        private String fullname;
        private String plantName;
        private String imageUrl;
        private String notes;
        private String status;
        private LocalDateTime uploadedAt;

        public UploadSummary(Long id, String fullname, String plantName, String imageUrl, String notes, String status, LocalDateTime uploadedAt) {
            this.id = id;
            this.fullname = fullname;
            this.plantName = plantName;
            this.imageUrl = imageUrl;
            this.notes = notes;
            this.status = status;
            this.uploadedAt = uploadedAt;
        }

        // Getters and Setters
        public Long getId() { return id; }
        public String getFullname() { return fullname; }
        public String getPlantName() { return plantName; }
        public String getImageUrl() { return imageUrl; }
        public String getNotes() { return notes; }
        public String getStatus() { return status; }
        public LocalDateTime getUploadedAt() { return uploadedAt; }
    }
}
