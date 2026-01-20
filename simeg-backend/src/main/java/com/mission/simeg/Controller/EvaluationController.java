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

    @GetMapping("/team/{equipeId}")
    public ResponseEntity<List<Evaluation>> getByTeam(@PathVariable Long equipeId) {
        List<Evaluation> evaluations = evaluationService.getByTeam(equipeId);
        return ResponseEntity.ok(evaluations);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Evaluation>> getByStatus(@PathVariable EvaluationStatus status) {
        List<Evaluation> evaluations = evaluationService.getByStatus(status);
        return ResponseEntity.ok(evaluations);
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<Evaluation> submitEvaluation(@PathVariable Long id) {
        Evaluation evaluation = evaluationService.submitEvaluation(id);
        return ResponseEntity.ok(evaluation);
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
