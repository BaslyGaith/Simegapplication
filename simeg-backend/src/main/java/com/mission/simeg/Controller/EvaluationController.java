package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;
import com.mission.simeg.Services.EvaluationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/evaluations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EvaluationController {

    private final EvaluationService evaluationService;

    @PostMapping
    public ResponseEntity<Evaluation> createEvaluation(@RequestBody Evaluation evaluation) {
        Evaluation created = evaluationService.createEvaluation(evaluation);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Evaluation> updateEvaluation(@PathVariable Long id, @RequestBody Evaluation evaluation) {
        Evaluation updated = evaluationService.updateEvaluation(id, evaluation);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvaluation(@PathVariable Long id) {
        evaluationService.deleteEvaluation(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Evaluation> getById(@PathVariable Long id) {
        Evaluation evaluation = evaluationService.getById(id);
        return ResponseEntity.ok(evaluation);
    }

    @GetMapping
    public ResponseEntity<List<Evaluation>> getAll() {
        List<Evaluation> evaluations = evaluationService.getAll();
        return ResponseEntity.ok(evaluations);
    }

    @GetMapping("/employee/{userId}")
    public ResponseEntity<List<Evaluation>> getByEmployee(@PathVariable Long userId) {
        List<Evaluation> evaluations = evaluationService.getByEmployee(userId);
        return ResponseEntity.ok(evaluations);
    }

    @GetMapping("/evaluator/{evaluateurId}")
    public ResponseEntity<List<Evaluation>> getByEvaluator(@PathVariable Long evaluateurId) {
        List<Evaluation> evaluations = evaluationService.getByEvaluator(evaluateurId);
        return ResponseEntity.ok(evaluations);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Evaluation>> getByStatus(@PathVariable EvaluationStatus status) {
        List<Evaluation> evaluations = evaluationService.getByStatus(status);
        return ResponseEntity.ok(evaluations);
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<?> submitEvaluation(@PathVariable Long id) {
        try {
            System.out.println("DEBUG: [EvaluationController] START submit for ID: " + id);
            Evaluation evaluation = evaluationService.submitEvaluation(id);
            System.out.println("DEBUG: [EvaluationController] SUCCESS for ID: " + id);
            return ResponseEntity.ok(evaluation);
        } catch (IllegalStateException e) {
            System.err.println("DEBUG: [EvaluationController] IllegalStateException: " + e.getMessage());
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        } catch (Exception e) {
            System.err.println("DEBUG: [EvaluationController] CRITICAL ERROR: " + e.getMessage());
            e.printStackTrace();

            // Return full error details to the frontend for debugging
            java.io.StringWriter sw = new java.io.StringWriter();
            java.io.PrintWriter pw = new java.io.PrintWriter(sw);
            e.printStackTrace(pw);

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of(
                            "error", e.getMessage() != null ? e.getMessage() : "Unknown error",
                            "type", e.getClass().getSimpleName(),
                            "stackTrace", sw.toString()));
        }
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<Evaluation> completeEvaluation(@PathVariable Long id) {
        Evaluation evaluation = evaluationService.completeEvaluation(id);
        return ResponseEntity.ok(evaluation);
    }

    @PatchMapping("/{id}/hr-validate")
    public ResponseEntity<Evaluation> validateByHR(@PathVariable Long id) {
        Evaluation evaluation = evaluationService.validateByHR(id);
        return ResponseEntity.ok(evaluation);
    }

    @PatchMapping("/{id}/hr-reject")
    public ResponseEntity<Evaluation> rejectByHR(@PathVariable Long id, @RequestParam String reason) {
        Evaluation evaluation = evaluationService.rejectByHR(id, reason);
        return ResponseEntity.ok(evaluation);
    }
}
