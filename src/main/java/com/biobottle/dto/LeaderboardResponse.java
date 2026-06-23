package com.biobottle.dto;

public class LeaderboardResponse {

    private int rank;
    private String fullname;
    private int ecoPoints;
    private long plantsGrown;

    public LeaderboardResponse() {}

    public LeaderboardResponse(int rank, String fullname, int ecoPoints, long plantsGrown) {
        this.rank = rank;
        this.fullname = fullname;
        this.ecoPoints = ecoPoints;
        this.plantsGrown = plantsGrown;
    }

    public int getRank() {
        return rank;
    }

    public void setRank(int rank) {
        this.rank = rank;
    }

    public String getFullname() {
        return fullname;
    }

    public void setFullname(String fullname) {
        this.fullname = fullname;
    }

    public int getEcoPoints() {
        return ecoPoints;
    }

    public void setEcoPoints(int ecoPoints) {
        this.ecoPoints = ecoPoints;
    }

    public long getPlantsGrown() {
        return plantsGrown;
    }

    public void setPlantsGrown(long plantsGrown) {
        this.plantsGrown = plantsGrown;
    }
}
