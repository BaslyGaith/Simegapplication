package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;
import com.mission.simeg.Entites.Utilisateur;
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
    private final com.mission.simeg.Repositories.UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;

    @Override
    public Evaluation createEvaluation(Evaluation evaluation) {
        if (evaluation.getIndividualObjectives() != null) {
            evaluation.getIndividualObjectives().forEach(obj -> obj.setEvaluation(evaluation));
        }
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

        // Update objectives
        existing.getIndividualObjectives().clear();
        if (evaluation.getIndividualObjectives() != null) {
            evaluation.getIndividualObjectives().forEach(obj -> {
                obj.setEvaluation(existing);
                existing.getIndividualObjectives().add(obj);
            });
        }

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
        System.out.println("DEBUG: [EvaluationServiceImpl] START submit for ID: " + id);
        try {
            // 1. Fetch the evaluation with full details
            Evaluation evaluation = evaluationRepository.findByIdWithUserAndSupervisor(id)
                    .orElseThrow(() -> new RuntimeException("Evaluation not found with id: " + id));

            Utilisateur evalue = evaluation.getEvalue();
            if (evalue == null) {
                System.err.println(
                        "DEBUG: [EvaluationServiceImpl] CRITICAL: Evaluation " + id + " has no employee (evalue)!");
                throw new IllegalStateException("This performance sheet is not linked to any employee.");
            }

            System.out.println("DEBUG: [EvaluationServiceImpl] Submitting sheet for: " + evalue.getNom() + " "
                    + evalue.getPrenom() + " (" + evalue.getEmail() + ")");

            // 2. Identify the Evaluator (N+1 -> vermeghelp -> self)
            Utilisateur evaluator = null;

            if (evalue.getSupervisor() != null) {
                evaluator = evalue.getSupervisor();
                System.out.println("DEBUG: [EvaluationServiceImpl] Strategy: N+1 -> " + evaluator.getEmail());
            } else {
                // Check if admin user exists as fallback
                java.util.Optional<Utilisateur> fallbackAdmin = utilisateurRepository
                        .findByEmail("vermeghelp@vermeg.com");
                if (fallbackAdmin.isPresent()) {
                    evaluator = fallbackAdmin.get();
                    System.out.println(
                            "DEBUG: [EvaluationServiceImpl] Strategy: Fallback Admin -> " + evaluator.getEmail());
                } else {
                    // Self-eval as absolute fallback
                    evaluator = evalue;
                    System.out.println("DEBUG: [EvaluationServiceImpl] Strategy: Self (No supervisor/admin found) -> "
                            + evaluator.getEmail());
                }
            }

            // 3. Update status and Conductory
            evaluation.setEvaluateur(evaluator);
            evaluation.setStatus(EvaluationStatus.SUBMITTED);

            Evaluation saved = evaluationRepository.save(evaluation);
            evaluationRepository.flush();

            System.out.println("DEBUG: [EvaluationServiceImpl] DB Update Successful. Status set to SUBMITTED.");

            // 4. Send Notification (Silent Fail)
            try {
                if (evaluator != null && !evaluator.getId().equals(evalue.getId())) {
                    String msg = evalue.getPrenom() + " " + evalue.getNom()
                            + " has submitted their performance evaluation for your review.";
                    notificationService.createNotification(evaluator.getId(), msg, "TEAM");
                }
            } catch (Exception notifEx) {
                System.err.println(
                        "DEBUG: [EvaluationServiceImpl] Notification Warning (Non-Fatal): " + notifEx.getMessage());
            }

            return saved;
        } catch (Exception e) {
            System.err.println("DEBUG: [EvaluationServiceImpl] SUBMIT ERROR GLOBAL: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public Evaluation completeEvaluation(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.VALIDATED_BY_N1);
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify HR that a new evaluation is ready for validation
        String msg = "A new evaluation for " + saved.getEvalue().getPrenom() + " " + saved.getEvalue().getNom()
                + " has been validated by N+1 and is pending final HR validation.";
        notificationService.notifyRH(msg, "RH");

        return saved;
    }

    @Override
    public Evaluation validateByHR(Long id) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.COMPLETED);
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify the employee
        String employeeMsg = "YOUR PERFORMANCE SHEET IS FINALIZED! Your evaluation '" + saved.getTitre()
                + "' has received final validation by RH/Admin.";
        notificationService.createNotification(saved.getEvalue().getId(), employeeMsg, "RH");

        // Notify the evaluator (Manager)
        if (saved.getEvaluateur() != null) {
            String managerMsg = "The evaluation you submitted for " + saved.getEvalue().getPrenom() + " "
                    + saved.getEvalue().getNom() + " has received global validation by RH. Score is finalized.";
            notificationService.createNotification(saved.getEvaluateur().getId(), managerMsg, "RH");
        }

        return saved;
    }

    @Override
    public Evaluation rejectByHR(Long id, String reason) {
        Evaluation evaluation = getById(id);
        evaluation.setStatus(EvaluationStatus.MODIFICATION_REQUESTED);
        // We could store the reason in comments or a new field, but let's just use it
        // in the notification for now
        Evaluation saved = evaluationRepository.save(evaluation);

        // Notify the employee
        String employeeMsg = "Your evaluation '" + saved.getTitre()
                + "' has been returned for MODIFICATION by HR. Reason: " + reason;
        notificationService.createNotification(saved.getEvalue().getId(), employeeMsg, "RH");

        // Notify the evaluator (Manager)
        if (saved.getEvaluateur() != null) {
            String managerMsg = "The evaluation for " + saved.getEvalue().getPrenom() + " "
                    + saved.getEvalue().getNom() + " was returned for MODIFICATION by HR. Reason: " + reason;
            notificationService.createNotification(saved.getEvaluateur().getId(), managerMsg, "RH");
        }

        return saved;
    }
}
