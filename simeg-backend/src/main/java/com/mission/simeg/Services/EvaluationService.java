package com.mission.simeg.Services;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;

import java.util.List;

public interface EvaluationService {

    Evaluation createEvaluation(Evaluation evaluation);

    Evaluation updateEvaluation(Long id, Evaluation evaluation);

    void deleteEvaluation(Long id);

    Evaluation getById(Long id);

    List<Evaluation> getByEmployee(Long userId);

    List<Evaluation> getByEvaluator(Long evaluateurId);

    List<Evaluation> getByTeam(Long equipeId);

    List<Evaluation> getByStatus(EvaluationStatus status);

    List<Evaluation> getAll();

    Evaluation submitEvaluation(Long id);

    Evaluation completeEvaluation(Long id);

    Evaluation validateByHR(Long id);

    Evaluation rejectByHR(Long id, String reason);
}
