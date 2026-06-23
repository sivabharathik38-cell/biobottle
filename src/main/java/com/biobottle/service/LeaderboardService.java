package com.biobottle.service;

import com.biobottle.dto.LeaderboardResponse;
import com.biobottle.entity.User;
import com.biobottle.repository.PlantUploadRepository;
import com.biobottle.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class LeaderboardService {

    private final UserRepository userRepository;
    private final PlantUploadRepository plantUploadRepository;

    @Autowired
    public LeaderboardService(UserRepository userRepository, PlantUploadRepository plantUploadRepository) {
        this.userRepository = userRepository;
        this.plantUploadRepository = plantUploadRepository;
    }

    public List<LeaderboardResponse> getLeaderboard() {
        List<User> topUsers = userRepository.findTop10ByOrderByEcoPointsDesc();
        List<LeaderboardResponse> leaderboard = new ArrayList<>();

        int rank = 1;
        for (User user : topUsers) {
            // Count verified planting uploads as plants grown
            long plantsGrown = plantUploadRepository.countByUserAndStatus(user, "VERIFIED");
            
            // Fallback to scans if they have no uploads yet, or just count verified uploads
            leaderboard.add(new LeaderboardResponse(
                    rank++,
                    user.getFullname(),
                    user.getEcoPoints(),
                    plantsGrown
            ));
        }

        return leaderboard;
    }
}
