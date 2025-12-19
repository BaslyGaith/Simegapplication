package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Training;
import com.mission.simeg.Entites.TrainingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository for Training entity
 */
@Repository
public interface TrainingRepository extends JpaRepository<Training, Long> {

    /**
     * Find trainings by status
     */
    List<Training> findByStatus(TrainingStatus status);

    /**
     * Find trainings by category
     */
    List<Training> findByCategory(String category);

    /**
     * Find upcoming trainings (start date >= today)
     */
    @Query("SELECT t FROM Training t WHERE t.startDate >= :today AND t.status = 'UPCOMING' ORDER BY t.startDate")
    List<Training> findUpcomingTrainings(LocalDate today);

    /**
     * Find all available trainings (not full and not cancelled)
     */
    @Query("SELECT t FROM Training t WHERE t.status != 'CANCELLED' AND " +
            "(t.maxParticipants IS NULL OR SIZE(t.enrollments) < t.maxParticipants)")
    List<Training> findAvailableTrainings();
}
