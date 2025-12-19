package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;
import com.mission.simeg.Repositories.EvaluationRepository;
import com.mission.simeg.Services.EvaluationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EvaluationServiceImpl implements EvaluationService {

    private final EvaluationRepository evaluationRepository;

    @Override
    public Evaluation createEvaluation(Evaluation evaluation) {
        return evaluationRepository.save(evaluation);
    }

    @Override
    public Evaluation updateEvaluation(Long id, Evaluation evaluation) {
        Evaluation existing = getById(id);
        existing.setTitre(evaluation.getTitre());
        existing.setType(evaluation.getType());
        existing.setDateEvaluation(evaluation.getDateEvaluation());
        existing.setScoreGlobal(evaluation.getScoreGlobal());
        existing.setCommentaires(evaluation.getCommentaires());
        existing.setObjectifsAtteints(evaluation.getObjectifsAtteints());
        existing.setPointsAmeliorer(evaluation.getPointsAmeliorer());
        return evaluationRepository.save(existing);
    }

    @Override
    public void deleteEvaluation(Long id) {
        evaluationRepository.deleteById(id);
    }

    @Override
    public Evaluation getById(Long id) {
        return evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evaluation not found with id: " + id));
    }

    @Override
    public List<Evaluation> getByEmployee(Long userId) {
        return evaluationRepository.findByEvalueId(userId);
    }

    @Override
    public List<Evaluation> getByEvaluator(Long evaluateurId) {
        return evaluationRepository.findByEvaluateurId(evaluateurId);
    }

    @Override
    public List<Evaluation> getByTeam(Long equipeId) {
        return evaluationRepository.findByEquipeIdOrderByDateEvaluationDesc(equipeId);
    }

    @Override
    public List<Evaluation> getByStatus(EvaluationStatus status) {
        return evaluationRepository.findByStatus(status);
    }

    @Override
    public List<Evaluation> getAll() {
        return evaluationRepository.findAll();
    }

    @Override
    public Evaluation submitEvaluation(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.PENDING);
        return evaluationRepository.save(evaluation);
    }

    @Override
    public Evaluation completeEvaluation(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.COMPLETED);
        return evaluationRepository.save(evaluation);
    }
}
