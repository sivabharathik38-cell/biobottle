package com.biobottle.service;

import com.biobottle.entity.Bottle;
import com.biobottle.entity.PlantUpload;
import com.biobottle.entity.User;
import com.biobottle.exception.ResourceNotFoundException;
import com.biobottle.repository.BottleRepository;
import com.biobottle.repository.PlantUploadRepository;
import com.biobottle.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class UploadService {

    private final PlantUploadRepository plantUploadRepository;
    private final BottleRepository bottleRepository;
    private final UserRepository userRepository;

    @Autowired
    public UploadService(
            PlantUploadRepository plantUploadRepository,
            BottleRepository bottleRepository,
            UserRepository userRepository
    ) {
        this.plantUploadRepository = plantUploadRepository;
        this.bottleRepository = bottleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PlantUpload saveUpload(String userEmail, Long bottleId, String imageUrl, String notes) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Bottle bottle = bottleRepository.findById(bottleId)
                .orElseThrow(() -> new ResourceNotFoundException("Bottle not found with ID: " + bottleId));

        PlantUpload upload = new PlantUpload();
        upload.setUser(user);
        upload.setBottle(bottle);
        upload.setImageUrl(imageUrl);
        upload.setNotes(notes);
        upload.setStatus("PENDING"); // Awaiting admin verification

        return plantUploadRepository.save(upload);
    }

    public List<PlantUpload> getUserUploads(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));
        return plantUploadRepository.findByUserOrderByUploadedAtDesc(user);
    }
}
