package com.biobottle.repository;

import com.biobottle.entity.Bottle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface BottleRepository extends JpaRepository<Bottle, Long> {
    Optional<Bottle> findByQrCode(String qrCode);
}
