package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Enum.SupportRequestType;
import com.mission.simeg.Entites.Enum.TacheStatus;
import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import com.mission.simeg.Repositories.TacheRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.NotificationService;
import com.mission.simeg.Services.SupportRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SupportRequestServiceImpl implements SupportRequestService {

    private final TacheRepository tacheRepository;
    private final ProjetRepository projetRepository;
    private final EquipeRepository equipeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final NotificationService notificationService;

    private static final String IT_SUPPORT_PROJECT = "Support IT Project";
    private static final String ADMIN_PROJECT = "Support Administrator Project";
    private static final String RH_PROJECT = "Support RH Project";

    @Override
    @Transactional
    public Tache createSupportRequest(String title, String description, SupportRequestType requestType,
            Long creatorId) {
        log.info("Creating support request: type={}, creator={}", requestType, creatorId);

        // Determine which project based on request type
        String projectName = getProjectNameForRequestType(requestType);
        Projet project = projetRepository.findByProjectName(projectName);

        if (project == null) {
            throw new RuntimeException("Support project not found: " + projectName);
        }

        Equipe team = project.getTeam();
        if (team == null) {
            throw new RuntimeException("No team assigned to support project: " + projectName);
        }

        Utilisateur creator = utilisateurRepository.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("User not found: " + creatorId));

        // Get team manager (chef) as supervisor
        Utilisateur teamManager = team.getChef();

        // Create the task
        Tache supportRequest = Tache.builder()
                .nom(title)
                .description(description)
                .status(TacheStatus.OPEN)
                .priority("MEDIUM")
                .isSupportRequest(true)
                .supportRequestType(requestType)
                .projet(project)
                .createdBy(creator)
                .superviser(teamManager)
                .dateDebut(LocalDate.now())
                .progress(0)
                .build();

        // Add team manager as a member if available
        if (teamManager != null) {
            supportRequest.getMembres().add(teamManager);
        }

        Tache savedRequest = tacheRepository.save(supportRequest);

        // Send notification to team manager
        if (teamManager != null) {
            notificationService.createNotification(
                    teamManager.getId(),
                    "New Support Request: " + title,
                    "TASK");
        }

        // Send notification to admins
        notificationService.notifyAdmins(
                "New support request created by " + creator.getPrenom() + " " + creator.getNom() + ": " + title,
                "TASK");

        log.info("Created support request with ID: {}", savedRequest.getId());
        return savedRequest;
    }

    @Override
    public List<Tache> getMyRequests(Long userId) {
        return tacheRepository.findByCreatedByIdAndIsSupportRequestTrue(userId);
    }

    @Override
    public List<Tache> getTeamRequests(String teamName) {
        String projectName = getProjectNameForTeamName(teamName);
        Projet project = projetRepository.findByProjectName(projectName);
        if (project == null) {
            return List.of();
        }
        return tacheRepository.findByProjetIdAndIsSupportRequestTrue(project.getId());
    }

    @Override
    public List<SupportRequestType> getRequestTypesByTeam(String teamCategory) {
        return SupportRequestType.getByTeamCategory(teamCategory);
    }

    private String getProjectNameForRequestType(SupportRequestType requestType) {
        String teamCategory = requestType.getTeamCategory();
        return switch (teamCategory) {
            case "IT_SUPPORT" -> IT_SUPPORT_PROJECT;
            case "ADMINISTRATOR" -> ADMIN_PROJECT;
            case "RH" -> RH_PROJECT;
            default -> throw new RuntimeException("Unknown team category: " + teamCategory);
        };
    }

    private String getProjectNameForTeamName(String teamName) {
        return switch (teamName.toUpperCase()) {
            case "IT SUPPORT TEAM", "IT_SUPPORT" -> IT_SUPPORT_PROJECT;
            case "ADMINISTRATOR TEAM", "ADMINISTRATOR" -> ADMIN_PROJECT;
            case "RH TEAM", "RH" -> RH_PROJECT;
            default -> throw new RuntimeException("Unknown team name: " + teamName);
        };
    }
}
