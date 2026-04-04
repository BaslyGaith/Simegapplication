package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.PerformanceObjective;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PerformanceObjectiveRepository extends JpaRepository<PerformanceObjective, Long> {
}
