package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.EnrollmentStatus;
import com.mission.simeg.Entites.Training;
import com.mission.simeg.Entites.TrainingEnrollment;
import com.mission.simeg.Entites.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for TrainingEnrollment entity
 */
@Repository
public interface TrainingEnrollmentRepository extends JpaRepository<TrainingEnrollment, Long> {

    /**
     * Find all enrollments for a specific training
     */
    List<TrainingEnrollment> findByTraining(Training training);

    /**
     * Find all enrollments for a specific user
     */
    List<TrainingEnrollment> findByUser(Utilisateur user);

    /**
     * Find enrollments by user and status
     */
    List<TrainingEnrollment> findByUserAndStatus(Utilisateur user, EnrollmentStatus status);

    /**
     * Check if user is already enrolled in a training
     */
    Optional<TrainingEnrollment> findByTrainingAndUser(Training training, Utilisateur user);

    /**
     * Count enrollments for a training by status
     */
    long countByTrainingAndStatus(Training training, EnrollmentStatus status);
}
