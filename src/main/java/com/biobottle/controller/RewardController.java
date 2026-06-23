package com.biobottle.controller;

import com.biobottle.dto.RedeemRequest;
import com.biobottle.entity.Reward;
import com.biobottle.entity.RewardRedemption;
import com.biobottle.service.RewardService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/rewards")
public class RewardController {

    private final RewardService rewardService;

    @Autowired
    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping
    public ResponseEntity<List<Reward>> getAllRewards() {
        return ResponseEntity.ok(rewardService.getAllRewards());
    }

    @PostMapping("/redeem")
    public ResponseEntity<RewardRedemption> redeemReward(Principal principal, @Valid @RequestBody RedeemRequest request) {
        RewardRedemption redemption = rewardService.redeemReward(principal.getName(), request.getRewardId());
        return ResponseEntity.ok(redemption);
    }
}
