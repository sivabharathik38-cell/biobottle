package com.biobottle.repository;

import com.biobottle.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    
    // Find top users by eco points
    List<User> findTop10ByOrderByEcoPointsDesc();

    @Query("SELECT SUM(u.ecoPoints) FROM User u")
    Long sumTotalEcoPoints();
}
