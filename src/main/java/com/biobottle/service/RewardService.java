package com.biobottle.service;

import com.biobottle.entity.Reward;
import com.biobottle.entity.RewardRedemption;
import com.biobottle.entity.User;
import com.biobottle.exception.BadRequestException;
import com.biobottle.exception.ResourceNotFoundException;
import com.biobottle.repository.RewardRedemptionRepository;
import com.biobottle.repository.RewardRepository;
import com.biobottle.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class RewardService {

    private final RewardRepository rewardRepository;
    private final RewardRedemptionRepository redemptionRepository;
    private final UserRepository userRepository;

    @Autowired
    public RewardService(
            RewardRepository rewardRepository,
            RewardRedemptionRepository redemptionRepository,
            UserRepository userRepository
    ) {
        this.rewardRepository = rewardRepository;
        this.redemptionRepository = redemptionRepository;
        this.userRepository = userRepository;
    }

    public List<Reward> getAllRewards() {
        return rewardRepository.findAll();
    }

    @Transactional
    public RewardRedemption redeemReward(String userEmail, Long rewardId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Reward reward = rewardRepository.findById(rewardId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward not found with ID: " + rewardId));

        if (user.getEcoPoints() < reward.getPointsRequired()) {
            throw new BadRequestException("Insufficient eco points! You need " + 
                    reward.getPointsRequired() + " points, but only have " + user.getEcoPoints());
        }

        // Deduct points
        user.setEcoPoints(user.getEcoPoints() - reward.getPointsRequired());
        userRepository.save(user);

        // Save redemption record
        RewardRedemption redemption = new RewardRedemption(user, reward);
        return redemptionRepository.save(redemption);
    }
}
