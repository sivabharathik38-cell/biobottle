package com.biobottle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "bottles")
public class Bottle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "qr_code", nullable = false, unique = true, length = 100)
    private String qrCode;

    @Column(name = "plant_name", nullable = false, length = 100)
    private String plantName;

    @Column(name = "plant_type", nullable = false, length = 100)
    private String plantType;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;

    // Constructors
    public Bottle() {}

    public Bottle(String qrCode, String plantName, String plantType, String description) {
        this.qrCode = qrCode;
        this.plantName = plantName;
        this.plantType = plantType;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getQrCode() {
        return qrCode;
    }

    public void setQrCode(String qrCode) {
        this.qrCode = qrCode;
    }

    public String getPlantName() {
        return plantName;
    }

    public void setPlantName(String plantName) {
        this.plantName = plantName;
    }

    public String getPlantType() {
        return plantType;
    }

    public void setPlantType(String plantType) {
        this.plantType = plantType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
