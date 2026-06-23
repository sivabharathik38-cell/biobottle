package com.biobottle.dto;

public class AuthResponse {

    private String token;
    private Long id;
    private String fullname;
    private String email;
    private String role;
    private int ecoPoints;

    public AuthResponse() {}

    public AuthResponse(String token, Long id, String fullname, String email, String role, int ecoPoints) {
        this.token = token;
        this.id = id;
        this.fullname = fullname;
        this.email = email;
        this.role = role;
        this.ecoPoints = ecoPoints;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullname() {
        return fullname;
    }

    public void setFullname(String fullname) {
        this.fullname = fullname;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public int getEcoPoints() {
        return ecoPoints;
    }

    public void setEcoPoints(int ecoPoints) {
        this.ecoPoints = ecoPoints;
    }
}
