package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.PerformanceCampaign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PerformanceCampaignRepository extends JpaRepository<PerformanceCampaign, Long> {
    Optional<PerformanceCampaign> findByActive(boolean active);
}
