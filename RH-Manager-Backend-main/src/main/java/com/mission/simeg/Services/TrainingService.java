package com.mission.simeg.Services;

import com.mission.simeg.Entites.Training;
import com.mission.simeg.Entites.TrainingEnrollment;
import com.mission.simeg.Entites.TrainingStatus;

import java.util.List;

/**
 * Service interface for Training management
 */
public interface TrainingService {

    /**
     * Create a new training
     */
    Training createTraining(Training training);

    /**
     * Get training by ID
     */
    Training getTrainingById(Long id);

    /**
     * Get all trainings
     */
    List<Training> getAllTrainings();

    /**
     * Get trainings by status
     */
    List<Training> getTrainingsByStatus(TrainingStatus status);

    /**
     * Get upcoming trainings
     */
    List<Training> getUpcomingTrainings();

    /**
     * Get available trainings (not full)
     */
    List<Training> getAvailableTrainings();

    /**
     * Update training
     */
    Training updateTraining(Long id, Training training);

    /**
     * Delete training
     */
    void deleteTraining(Long id);

    /**
     * Enroll user in training
     */
    TrainingEnrollment enrollUser(Long trainingId, Long userId);

    /**
     * Get all enrollments for a training
     */
    List<TrainingEnrollment> getEnrollmentsForTraining(Long trainingId);

    /**
     * Get all enrollments for a user
     */
    List<TrainingEnrollment> getEnrollmentsForUser(Long userId);

    /**
     * Update enrollment progress
     */
    TrainingEnrollment updateEnrollmentProgress(Long enrollmentId, Integer progress, Double score);

    /**
     * Complete enrollment
     */
    TrainingEnrollment completeEnrollment(Long enrollmentId);

    /**
     * Withdraw from training
     */
    void withdrawEnrollment(Long enrollmentId);
}
