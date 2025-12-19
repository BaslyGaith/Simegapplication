package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Training;
import com.mission.simeg.Entites.TrainingEnrollment;
import com.mission.simeg.Entites.TrainingStatus;
import com.mission.simeg.Services.TrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Training management
 */
@RestController
@RequestMapping("/api/trainings")
@RequiredArgsConstructor
@CrossOrigin("*")
public class TrainingController {

    private final TrainingService trainingService;

    @PostMapping
    public ResponseEntity<Training> createTraining(@RequestBody Training training) {
        try {
            Training created = trainingService.createTraining(training);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Training> getTraining(@PathVariable Long id) {
        try {
            Training training = trainingService.getTrainingById(id);
            return ResponseEntity.ok(training);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Training>> getAllTrainings() {
        List<Training> trainings = trainingService.getAllTrainings();
        return ResponseEntity.ok(trainings);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Training>> getTrainingsByStatus(@PathVariable String status) {
        try {
            TrainingStatus trainingStatus = TrainingStatus.valueOf(status.toUpperCase());
            List<Training> trainings = trainingService.getTrainingsByStatus(trainingStatus);
            return ResponseEntity.ok(trainings);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<Training>> getUpcomingTrainings() {
        List<Training> trainings = trainingService.getUpcomingTrainings();
        return ResponseEntity.ok(trainings);
    }

    @GetMapping("/available")
    public ResponseEntity<List<Training>> getAvailableTrainings() {
        List<Training> trainings = trainingService.getAvailableTrainings();
        return ResponseEntity.ok(trainings);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Training> updateTraining(
            @PathVariable Long id,
            @RequestBody Training training) {
        try {
            Training updated = trainingService.updateTraining(id, training);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTraining(@PathVariable Long id) {
        try {
            trainingService.deleteTraining(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{trainingId}/enroll/{userId}")
    public ResponseEntity<TrainingEnrollment> enrollUser(
            @PathVariable Long trainingId,
            @PathVariable Long userId) {
        try {
            TrainingEnrollment enrollment = trainingService.enrollUser(trainingId, userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{trainingId}/enrollments")
    public ResponseEntity<List<TrainingEnrollment>> getEnrollments(@PathVariable Long trainingId) {
        try {
            List<TrainingEnrollment> enrollments = trainingService.getEnrollmentsForTraining(trainingId);
            return ResponseEntity.ok(enrollments);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/user/{userId}/enrollments")
    public ResponseEntity<List<TrainingEnrollment>> getUserEnrollments(@PathVariable Long userId) {
        List<TrainingEnrollment> enrollments = trainingService.getEnrollmentsForUser(userId);
        return ResponseEntity.ok(enrollments);
    }

    @PatchMapping("/enrollments/{enrollmentId}/progress")
    public ResponseEntity<TrainingEnrollment> updateProgress(
            @PathVariable Long enrollmentId,
            @RequestParam(required = false) Integer progress,
            @RequestParam(required = false) Double score) {
        try {
            TrainingEnrollment updated = trainingService.updateEnrollmentProgress(enrollmentId, progress, score);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PatchMapping("/enrollments/{enrollmentId}/complete")
    public ResponseEntity<TrainingEnrollment> completeEnrollment(@PathVariable Long enrollmentId) {
        try {
            TrainingEnrollment completed = trainingService.completeEnrollment(enrollmentId);
            return ResponseEntity.ok(completed);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/enrollments/{enrollmentId}")
    public ResponseEntity<Void> withdrawEnrollment(@PathVariable Long enrollmentId) {
        try {
            trainingService.withdrawEnrollment(enrollmentId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
