package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.*;
import com.mission.simeg.Repositories.TrainingEnrollmentRepository;
import com.mission.simeg.Repositories.TrainingRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.TrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Service implementation for Training management
 */
@Service
@RequiredArgsConstructor
@Transactional
public class TrainingServiceImpl implements TrainingService {

    private final TrainingRepository trainingRepository;
    private final TrainingEnrollmentRepository enrollmentRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public Training createTraining(Training training) {
        if (training.getCreatedAt() == null) {
            training.setCreatedAt(LocalDateTime.now());
        }
        if (training.getStatus() == null) {
            training.setStatus(TrainingStatus.UPCOMING);
        }
        return trainingRepository.save(training);
    }

    @Override
    @Transactional(readOnly = true)
    public Training getTrainingById(Long id) {
        return trainingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Training not found with id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Training> getAllTrainings() {
        return trainingRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Training> getTrainingsByStatus(TrainingStatus status) {
        return trainingRepository.findByStatus(status);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Training> getUpcomingTrainings() {
        return trainingRepository.findUpcomingTrainings(LocalDate.now());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Training> getAvailableTrainings() {
        return trainingRepository.findAvailableTrainings();
    }

    @Override
    public Training updateTraining(Long id, Training updatedTraining) {
        Training training = getTrainingById(id);

        if (updatedTraining.getTitle() != null) {
            training.setTitle(updatedTraining.getTitle());
        }
        if (updatedTraining.getDescription() != null) {
            training.setDescription(updatedTraining.getDescription());
        }
        if (updatedTraining.getInstructor() != null) {
            training.setInstructor(updatedTraining.getInstructor());
        }
        if (updatedTraining.getDurationHours() != null) {
            training.setDurationHours(updatedTraining.getDurationHours());
        }
        if (updatedTraining.getMaxParticipants() != null) {
            training.setMaxParticipants(updatedTraining.getMaxParticipants());
        }
        if (updatedTraining.getStartDate() != null) {
            training.setStartDate(updatedTraining.getStartDate());
        }
        if (updatedTraining.getEndDate() != null) {
            training.setEndDate(updatedTraining.getEndDate());
        }
        if (updatedTraining.getStatus() != null) {
            training.setStatus(updatedTraining.getStatus());
        }

        return trainingRepository.save(training);
    }

    @Override
    public void deleteTraining(Long id) {
        trainingRepository.deleteById(id);
    }

    @Override
    public TrainingEnrollment enrollUser(Long trainingId, Long userId) {
        Training training = getTrainingById(trainingId);
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        // Check if training is full
        if (training.isFull()) {
            throw new RuntimeException("Training is full");
        }

        // Check if user is already enrolled
        if (enrollmentRepository.findByTrainingAndUser(training, user).isPresent()) {
            throw new RuntimeException("User is already enrolled in this training");
        }

        TrainingEnrollment enrollment = new TrainingEnrollment();
        enrollment.setTraining(training);
        enrollment.setUser(user);
        enrollment.setStatus(EnrollmentStatus.ENROLLED);
        enrollment.setEnrolledAt(LocalDateTime.now());
        enrollment.setProgressPercentage(0);

        return enrollmentRepository.save(enrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TrainingEnrollment> getEnrollmentsForTraining(Long trainingId) {
        Training training = getTrainingById(trainingId);
        return enrollmentRepository.findByTraining(training);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TrainingEnrollment> getEnrollmentsForUser(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return enrollmentRepository.findByUser(user);
    }

    @Override
    public TrainingEnrollment updateEnrollmentProgress(Long enrollmentId, Integer progress, Double score) {
        TrainingEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with id: " + enrollmentId));

        if (progress != null) {
            enrollment.setProgressPercentage(Math.min(100, Math.max(0, progress)));
            if (enrollment.getProgressPercentage() > 0 && enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
                enrollment.setStatus(EnrollmentStatus.IN_PROGRESS);
            }
        }

        if (score != null) {
            enrollment.setFinalScore(score);
        }

        return enrollmentRepository.save(enrollment);
    }

    @Override
    public TrainingEnrollment completeEnrollment(Long enrollmentId) {
        TrainingEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with id: " + enrollmentId));

        enrollment.setStatus(EnrollmentStatus.COMPLETED);
        enrollment.setProgressPercentage(100);
        enrollment.setCompletedAt(LocalDateTime.now());

        return enrollmentRepository.save(enrollment);
    }

    @Override
    public void withdrawEnrollment(Long enrollmentId) {
        TrainingEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with id: " + enrollmentId));

        enrollment.setStatus(EnrollmentStatus.WITHDRAWN);
        enrollmentRepository.save(enrollment);
    }
}
