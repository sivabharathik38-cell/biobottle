package com.biobottle.service;

import com.biobottle.entity.Bottle;
import com.biobottle.entity.Scan;
import com.biobottle.entity.User;
import com.biobottle.exception.ResourceNotFoundException;
import com.biobottle.repository.BottleRepository;
import com.biobottle.repository.ScanRepository;
import com.biobottle.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ScanService {

    private final ScanRepository scanRepository;
    private final BottleRepository bottleRepository;
    private final UserRepository userRepository;

    @Autowired
    public ScanService(ScanRepository scanRepository, BottleRepository bottleRepository, UserRepository userRepository) {
        this.scanRepository = scanRepository;
        this.bottleRepository = bottleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Scan registerScan(String userEmail, String qrCode) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Bottle bottle = bottleRepository.findByQrCode(qrCode)
                .orElseThrow(() -> new ResourceNotFoundException("Bottle not found with QR Code: " + qrCode));

        // Create scan log
        Scan scan = new Scan(user, bottle);
        Scan savedScan = scanRepository.save(scan);

        // Optional: Award 10 points on scanning
        user.setEcoPoints(user.getEcoPoints() + 10);
        userRepository.save(user);

        return savedScan;
    }

    public List<Scan> getUserScans(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));
        return scanRepository.findByUserOrderByScanDateDesc(user);
    }
}
