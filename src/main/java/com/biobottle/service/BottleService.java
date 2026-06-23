package com.biobottle.service;

import com.biobottle.entity.Bottle;
import com.biobottle.exception.ResourceNotFoundException;
import com.biobottle.repository.BottleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BottleService {

    private final BottleRepository bottleRepository;

    @Autowired
    public BottleService(BottleRepository bottleRepository) {
        this.bottleRepository = bottleRepository;
    }

    public List<Bottle> getAllBottles() {
        return bottleRepository.findAll();
    }

    public Bottle getBottleById(Long id) {
        return bottleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bottle not found with ID: " + id));
    }

    public Bottle getBottleByQrCode(String qrCode) {
        return bottleRepository.findByQrCode(qrCode)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid QR Code! Bottle not registered: " + qrCode));
    }
}
