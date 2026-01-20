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
    private final com.mission.simeg.Services.NotificationService notificationService;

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
        List<Evaluation> evals = evaluationRepository.findAll();
        evals.forEach(this::populateUserImages);
        return evals;
    }

    private void populateUserImages(Evaluation eval) {
        if (eval.getEvalue() != null) {
            populateProfileImage(eval.getEvalue());
        }
        if (eval.getEvaluateur() != null) {
            populateProfileImage(eval.getEvaluateur());
        }
    }

    private void populateProfileImage(com.mission.simeg.Entites.Utilisateur user) {
        if (user.getProfileImage() == null || user.getProfileImage().isEmpty()) {
            // Re-using the logic from UtilisateurServiceImpl or just checking if a file
            // exists
            // Since we don't have direct access to the fileRepository easily here without
            // injecting it.
            // Actually, it's better to inject UtilisateurService if it has a way to
            // populate.
        }
    }

    @Override
    public Evaluation submitEvaluation(Long id) {
        Evaluation evaluation = getById(id);
        if (evaluation.getStatus() != EvaluationStatus.DRAFT && evaluation.getStatus() != EvaluationStatus.REJECTED) {
            throw new IllegalStateException("Only DRAFT or REJECTED evaluations can be submitted.");
        }
        evaluation.setStatus(EvaluationStatus.PENDING);
        return evaluationRepository.save(evaluation);
    }

    @Override
    public Evaluation completeEvaluation(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.COMPLETED);
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify HR that a new evaluation is ready for validation
        String msg = "A new evaluation for " + saved.getEvalue().getPrenom() + " " + saved.getEvalue().getNom()
                + " has been completed and is pending HR validation.";
        notificationService.notifyRH(msg, "RH");

        return saved;
    }

    @Override
    public Evaluation validateByHR(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.VALIDATED_BY_HR);
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify the employee
        String employeeMsg = "YOUR SCORE IS OK! Your performance evaluation '" + saved.getTitre()
                + "' has been VALIDATED by HR.";
        notificationService.createNotification(saved.getEvalue().getId(), employeeMsg, "RH");

        // Notify the evaluator (Manager)
        if (saved.getEvaluateur() != null) {
            String managerMsg = "The evaluation you submitted for " + saved.getEvalue().getPrenom() + " "
                    + saved.getEvalue().getNom() + " has been VALIDATED by HR. Score is finalized.";
            notificationService.createNotification(saved.getEvaluateur().getId(), managerMsg, "RH");
        }

        return saved;
    }

    @Override
    public Evaluation rejectByHR(Long id, String reason) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.REJECTED);
        // We could store the reason in comments or a new field, but let's just use it
        // in the notification for now
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify the employee
        String employeeMsg = "Your evaluation '" + saved.getTitre() + "' has been REJECTED by HR. Reason: " + reason
                + ". Please revise it.";
        notificationService.createNotification(saved.getEvalue().getId(), employeeMsg, "RH");

        // Notify the evaluator (Manager)
        if (saved.getEvaluateur() != null) {
            String managerMsg = "The evaluation for " + saved.getEvalue().getPrenom() + " "
                    + saved.getEvalue().getNom() + " was REJECTED by HR. Reason: " + reason;
            notificationService.createNotification(saved.getEvaluateur().getId(), managerMsg, "RH");
        }

        return saved;
    }
}
