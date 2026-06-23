package com.biobottle.repository;

import com.biobottle.entity.Scan;
import com.biobottle.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScanRepository extends JpaRepository<Scan, Long> {
    List<Scan> findByUserOrderByScanDateDesc(User user);
    long countByUser(User user);
}
