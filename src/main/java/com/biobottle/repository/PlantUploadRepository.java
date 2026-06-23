package com.biobottle.repository;

import com.biobottle.entity.PlantUpload;
import com.biobottle.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PlantUploadRepository extends JpaRepository<PlantUpload, Long> {
    List<PlantUpload> findByUserOrderByUploadedAtDesc(User user);
    List<PlantUpload> findAllByOrderByUploadedAtDesc();
    List<PlantUpload> findByStatusOrderByUploadedAtDesc(String status);
    long countByUser(User user);
    long countByUserAndStatus(User user, String status);
    long countByStatus(String status);
}
