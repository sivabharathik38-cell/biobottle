package com.biobottle.dto;

import jakarta.validation.constraints.NotNull;

public class RedeemRequest {

    @NotNull(message = "Reward ID is required")
    private Long rewardId;

    public RedeemRequest() {}

    public Long getRewardId() {
        return rewardId;
    }

    public void setRewardId(Long rewardId) {
        this.rewardId = rewardId;
    }
}
