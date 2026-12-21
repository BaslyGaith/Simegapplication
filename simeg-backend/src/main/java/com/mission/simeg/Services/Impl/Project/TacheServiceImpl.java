package com.mission.simeg.Services.Impl.Project;

import com.mission.simeg.Entites.SousTache;
import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Repositories.TacheRepository;
import com.mission.simeg.Services.Projet.TacheService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@org.springframework.transaction.annotation.Transactional
@Slf4j
public class TacheServiceImpl implements TacheService {

        private final TacheRepository tacheRepository;
        private final com.mission.simeg.Repositories.CommentaireRepository commentaireRepository;
        private final com.mission.simeg.Repositories.UtilisateurRepository utilisateurRepository;
        private final com.mission.simeg.Services.NotificationService notificationService;
        private final com.mission.simeg.Repositories.ProjetHistoriqueRepository projetHistoriqueRepository;
        private final com.mission.simeg.Repositories.TacheHistoryRepository tacheHistoryRepository;

        @Override
        public void addTache(Tache tache) {
                // Set createdBy if provided in the object or inferred from security context
                if (tache.getProjet() != null) {
                        com.mission.simeg.Entites.Projet project = tache.getProjet();
                        java.time.LocalDate projectStartDate = project.getStartDate();
                        java.time.LocalDate projectEndDate = project.getEndDate();

                        // Check Project Status - Project must be ACTIVE to create tasks
                        // We also allow OPEN if a team is assigned
                        String projectStatus = project.getStatus() != null ? project.getStatus().name() : "";
                        boolean hasTeam = project.getTeam() != null;

                        if (!"ACTIVE".equalsIgnoreCase(projectStatus)
                                        && !("OPEN".equalsIgnoreCase(projectStatus) && hasTeam)) {
                                String statusMessage;
                                if ("ON_HOLD".equalsIgnoreCase(projectStatus)) {
                                        statusMessage = "The project is currently on hold and not active. Tasks cannot be created at this time.";
                                } else if ("OPEN".equalsIgnoreCase(projectStatus)) {
                                        statusMessage = "The project is not assigned to any active team. Please assign the project to a team before creating tasks.";
                                } else if ("CLOSED".equalsIgnoreCase(projectStatus)) {
                                        statusMessage = "The project is completed. No new tasks can be created.";
                                } else {
                                        statusMessage = "The project is not active. Current status: " + projectStatus;
                                }
                                throw new RuntimeException(statusMessage);
                        }

                        // Check Task Start Date
                        if (tache.getDateDebut() != null) {
                                if (projectStartDate != null && tache.getDateDebut().isBefore(projectStartDate)) {
                                        throw new RuntimeException(
                                                        "Task Start Date cannot be before Project Start Date ("
                                                                        + projectStartDate + ")");
                                }
                                if (projectEndDate != null && tache.getDateDebut().isAfter(projectEndDate)) {
                                        throw new RuntimeException("Task Start Date cannot be after Project End Date ("
                                                        + projectEndDate + ")");
                                }
                        } else {
                                tache.setDateDebut(java.time.LocalDate.now()); // Fallback default
                        }

                        // Check Task End Date (DateFin)
                        if (tache.getDateFin() != null) {
                                if (projectStartDate != null && tache.getDateFin().isBefore(projectStartDate)) {
                                        throw new RuntimeException("Task End Date cannot be before Project Start Date ("
                                                        + projectStartDate + ")");
                                }
                                if (projectEndDate != null && tache.getDateFin().isAfter(projectEndDate)) {
                                        throw new RuntimeException("Task End Date cannot be after Project End Date ("
                                                        + projectEndDate + ")");
                                }
                                if (tache.getDateDebut() != null && tache.getDateFin().isBefore(tache.getDateDebut())) {
                                        throw new RuntimeException("Task End Date cannot be before Task Start Date");
                                }
                        }
                }

                // Automatic progress calculation based on subtasks
                if (tache.getSousTaches() != null && !tache.getSousTaches().isEmpty()) {
                        long checkedCount = tache.getSousTaches().stream().filter(SousTache::isChecked).count();
                        int progress = (int) ((checkedCount * 100.0) / tache.getSousTaches().size());
                        tache.setProgress(progress);
                } else {
                        tache.setProgress(0);
                }

                Tache savedTask = tacheRepository.save(tache);

                String projectName = savedTask.getProjet() != null ? savedTask.getProjet().getProjectName()
                                : "Unknown Project";

                // Notify Assignees (Members)
                if (savedTask.getMembres() != null && !savedTask.getMembres().isEmpty()) {
                        for (com.mission.simeg.Entites.Utilisateur member : savedTask.getMembres()) {
                                if (member == null || member.getId() == null)
                                        continue;
                                com.mission.simeg.Entites.Utilisateur fullMember = utilisateurRepository
                                                .findById(member.getId())
                                                .orElse(member);

                                // Notify the assignee
                                notificationService.createNotification(fullMember.getId(),
                                                "You have been assigned to task '" + savedTask.getNom()
                                                                + "' in project '" + projectName + "'",
                                                "TASK");

                                // Notify the assignee's supervisor
                                notificationService.notifySupervisor(fullMember,
                                                "Your team member " + fullMember.getPrenom() + " " + fullMember.getNom()
                                                                + " has been assigned to task '" + savedTask.getNom()
                                                                + "' in project '" + projectName
                                                                + "'",
                                                "TASK");
                        }
                }

                // Notify Participants (different from assignees)
                if (savedTask.getParticipants() != null && !savedTask.getParticipants().isEmpty()) {
                        for (com.mission.simeg.Entites.Utilisateur participant : savedTask.getParticipants()) {
                                if (participant == null || participant.getId() == null)
                                        continue;
                                com.mission.simeg.Entites.Utilisateur fullParticipant = utilisateurRepository
                                                .findById(participant.getId())
                                                .orElse(participant);

                                notificationService.createNotification(fullParticipant.getId(),
                                                "You are added as a participant to task '" + savedTask.getNom()
                                                                + "' in project '" + projectName
                                                                + "'",
                                                "TASK");
                        }
                }

                // Notify Project Team Leaders (Chef & Director)
                if (savedTask.getProjet() != null && savedTask.getProjet().getId() > 0) {
                        com.mission.simeg.Entites.Projet proj = savedTask.getProjet();
                        if (proj.getTeam() != null) {
                                com.mission.simeg.Entites.Equipe team = proj.getTeam();

                                // Notify Chef
                                if (team.getChef() != null) {
                                        notificationService.createNotification(team.getChef().getId(),
                                                        "New task '" + savedTask.getNom() + "' created in project '"
                                                                        + proj.getProjectName() + "'",
                                                        "TASK");
                                }

                                // Notify Director
                                if (team.getDirector() != null) {
                                        notificationService.createNotification(team.getDirector().getId(),
                                                        "New task '" + savedTask.getNom() + "' created in project '"
                                                                        + proj.getProjectName() + "'",
                                                        "TASK");
                                }
                        }
                }

                // Notify Admins
                notificationService
                                .notifyAdmins("New task '" + savedTask.getNom() + "' created in project '" + projectName
                                                + "'", "TASK");

                // Log History for initial assignees
                if (savedTask.getMembres() != null && !savedTask.getMembres().isEmpty()
                                && savedTask.getProjet() != null) {
                        for (com.mission.simeg.Entites.Utilisateur member : savedTask.getMembres()) {
                                if (member == null || member.getId() == null)
                                        continue;
                                com.mission.simeg.Entites.Utilisateur fullMember = utilisateurRepository
                                                .findById(member.getId()).orElse(null);
                                if (fullMember != null) {
                                        saveProjectHistory(savedTask.getProjet(),
                                                        com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.ADD_TEAM,
                                                        "Task '" + savedTask.getNom() + "' assigned to "
                                                                        + fullMember.getPrenom() + " "
                                                                        + fullMember.getNom(),
                                                        getCurrentUserName());
                                }
                        }
                }
        }

        @Override
        public void updateTache(Tache tache) {
                if (tache == null) {
                        throw new IllegalArgumentException("Task object cannot be null");
                }
                System.out.println(">>> SERVICE DEBUG [START]: updateTache - ID: " + tache.getId());
                try {
                        // Fetch the existing task to compare changes
                        Tache existingTask = tacheRepository.findById(tache.getId())
                                        .orElseThrow(() -> new RuntimeException("Task not found"));

                        String projectName = existingTask.getProjet() != null
                                        ? existingTask.getProjet().getProjectName()
                                        : "Unknown Project";

                        // Detect assignee changes (handle null collections)
                        java.util.Set<Long> oldAssigneeIds = existingTask.getMembres() != null
                                        ? existingTask.getMembres().stream()
                                                        .map(com.mission.simeg.Entites.Utilisateur::getId)
                                                        .collect(java.util.stream.Collectors.toSet())
                                        : new java.util.HashSet<>();

                        java.util.Set<Long> newAssigneeIds = tache.getMembres() != null
                                        ? tache.getMembres().stream()
                                                        .map(com.mission.simeg.Entites.Utilisateur::getId)
                                                        .collect(java.util.stream.Collectors.toSet())
                                        : new java.util.HashSet<>();

                        // Notify removed assignees
                        for (Long oldId : oldAssigneeIds) {
                                if (!newAssigneeIds.contains(oldId)) {
                                        notificationService.createNotification(oldId,
                                                        "Task '" + tache.getNom() + "' in project '" + projectName
                                                                        + "' has been reassigned to another team member",
                                                        "TASK");
                                }
                        }

                        // Notify new assignees
                        for (Long newId : newAssigneeIds) {
                                if (!oldAssigneeIds.contains(newId)) {
                                        com.mission.simeg.Entites.Utilisateur newAssignee = utilisateurRepository
                                                        .findById(newId)
                                                        .orElse(null);
                                        if (newAssignee != null) {
                                                notificationService.createNotification(newId,
                                                                "You have been assigned to task '" + tache.getNom()
                                                                                + "' in project '" + projectName + "'",
                                                                "TASK");

                                                // Notify supervisor of new assignee
                                                notificationService.notifySupervisor(newAssignee,
                                                                "Your team member " + newAssignee.getPrenom() + " "
                                                                                + newAssignee.getNom()
                                                                                + " has been assigned to task '"
                                                                                + tache.getNom() + "' in project '"
                                                                                + projectName
                                                                                + "'",
                                                                "TASK");

                                                // Notify Chef
                                                if (tache.getProjet() != null && tache.getProjet().getTeam() != null
                                                                && tache.getProjet().getTeam().getChef() != null) {
                                                        notificationService.createNotification(
                                                                        tache.getProjet().getTeam().getChef().getId(),
                                                                        "Task '" + tache.getNom() + "' assigned to "
                                                                                        + newAssignee.getPrenom() + " "
                                                                                        + newAssignee.getNom()
                                                                                        + " in your project '"
                                                                                        + projectName
                                                                                        + "'",
                                                                        "TASK");
                                                }
                                        }
                                }
                        }

                        // Detect participant changes (handle null collections)
                        java.util.Set<Long> oldParticipantIds = existingTask.getParticipants() != null
                                        ? existingTask.getParticipants().stream()
                                                        .map(com.mission.simeg.Entites.Utilisateur::getId)
                                                        .collect(java.util.stream.Collectors.toSet())
                                        : new java.util.HashSet<>();

                        java.util.Set<Long> newParticipantIds = tache.getParticipants() != null
                                        ? tache.getParticipants().stream()
                                                        .map(com.mission.simeg.Entites.Utilisateur::getId)
                                                        .collect(java.util.stream.Collectors.toSet())
                                        : new java.util.HashSet<>();

                        // Notify new participants
                        for (Long newParticipantId : newParticipantIds) {
                                if (!oldParticipantIds.contains(newParticipantId)) {
                                        // Fetch full participant details
                                        com.mission.simeg.Entites.Utilisateur participant = utilisateurRepository
                                                        .findById(newParticipantId)
                                                        .orElse(null);

                                        if (participant != null) {
                                                // Notify Participant
                                                notificationService.createNotification(newParticipantId,
                                                                "You are added as a participant to task '"
                                                                                + tache.getNom()
                                                                                + "' in project '" + projectName
                                                                                + "'",
                                                                "TASK");

                                                // Notify Participant's Supervisor
                                                notificationService.notifySupervisor(participant,
                                                                "Your team member " + participant.getPrenom() + " "
                                                                                + participant.getNom()
                                                                                + " added as participant to task '"
                                                                                + tache.getNom() + "'",
                                                                "TASK");

                                                // Notify Chef
                                                if (tache.getProjet() != null && tache.getProjet().getTeam() != null
                                                                && tache.getProjet().getTeam().getChef() != null) {
                                                        notificationService.createNotification(
                                                                        tache.getProjet().getTeam().getChef().getId(),
                                                                        "Participant " + participant.getPrenom() + " "
                                                                                        + participant.getNom()
                                                                                        + " added to task '"
                                                                                        + tache.getNom()
                                                                                        + "'",
                                                                        "TASK");
                                                }
                                        }
                                }
                        }

                        // Automatic progress calculation based on subtasks
                        if (tache.getSousTaches() != null && !tache.getSousTaches().isEmpty()) {
                                long checkedCount = tache.getSousTaches().stream().filter(SousTache::isChecked).count();
                                int progress = (int) ((checkedCount * 100.0) / tache.getSousTaches().size());
                                tache.setProgress(progress);
                        } else {
                                tache.setProgress(0);
                        }

                        // Save the updated task
                        Tache updatedTask = tacheRepository.save(tache);

                        // Notify admins only for significant updates (status change, assignee change,
                        // etc.)
                        boolean statusChanged = (existingTask.getStatus() != null && updatedTask.getStatus() != null &&
                                        !existingTask.getStatus().equals(updatedTask.getStatus()));
                        boolean assigneesChanged = !oldAssigneeIds.equals(newAssigneeIds);

                        if (statusChanged || assigneesChanged) {
                                notificationService.notifyAdmins(
                                                "Task '" + updatedTask.getNom() + "' in project '" + projectName
                                                                + "' has been updated",
                                                "TASK");
                        }

                        if (assigneesChanged && tache.getProjet() != null) {
                                // Log removed assignees
                                for (Long oldId : oldAssigneeIds) {
                                        if (!newAssigneeIds.contains(oldId)) {
                                                com.mission.simeg.Entites.Utilisateur oldAssignee = utilisateurRepository
                                                                .findById(oldId).orElse(null);
                                                if (oldAssignee != null) {
                                                        // Save to Task History
                                                        saveTaskHistory(tache, "Assignee Removed",
                                                                        "Removed assignee: " + oldAssignee.getPrenom()
                                                                                        + " " + oldAssignee.getNom());

                                                        // Also save to Project History
                                                        saveProjectHistory(tache.getProjet(),
                                                                        com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_ASSIGN,
                                                                        "Task '" + tache.getNom() + "' unassigned from "
                                                                                        + oldAssignee.getPrenom() + " "
                                                                                        + oldAssignee.getNom(),
                                                                        getCurrentUserName());
                                                }
                                        }
                                }

                                // Log new assignees
                                for (Long newId : newAssigneeIds) {
                                        if (!oldAssigneeIds.contains(newId)) {
                                                com.mission.simeg.Entites.Utilisateur newAssignee = utilisateurRepository
                                                                .findById(newId).orElse(null);
                                                if (newAssignee != null) {
                                                        // Save to Task History
                                                        saveTaskHistory(tache, "Assignee Added",
                                                                        "Assigned to: " + newAssignee.getPrenom() + " "
                                                                                        + newAssignee.getNom());

                                                        // Also save to Project History
                                                        saveProjectHistory(tache.getProjet(),
                                                                        com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.ADD_TEAM,
                                                                        "Task '" + tache.getNom() + "' assigned to "
                                                                                        + newAssignee.getPrenom() + " "
                                                                                        + newAssignee.getNom(),
                                                                        getCurrentUserName());
                                                }
                                        }
                                }
                        }
                        System.out.println(">>> SERVICE DEBUG [SUCCESS]: updateTache completed.");
                } catch (

                Exception e) {
                        System.err.println(">>> SERVICE DEBUG [ERROR]: updateTache failed: " + e.getMessage());
                        e.printStackTrace();
                        throw e;
                }
        }

        @Override
        public void deleteTache(Long id) {
                tacheRepository.deleteById(id);
        }

        @Override
        public Optional<Tache> getTache(Long id) {
                return tacheRepository.findById(id);
        }

        @Override
        public List<Tache> getAllTache() {
                return tacheRepository.findAll();
        }

        @Override
        public List<Tache> getTodosByProjectIdAndUserId(long projectId, long userId) {
                return tacheRepository.findTacheByProjetIdAndMembresId(projectId, userId);
        }

        @Override
        public List<Tache> getTasksByUserId(Long userId) {
                return tacheRepository.findTacheByMembresId(userId);
        }

        @Override
        public com.mission.simeg.DTO.CommentaireDTO addComment(Long taskId, String text, Long userId) {
                log.info(">>> [SERVICE] addComment - TaskID: {}, UserID: {}", taskId, userId);

                Tache tache = tacheRepository.findById(taskId)
                                .orElseThrow(() -> new RuntimeException("Task not found with ID: " + taskId));
                log.debug(">>> [SERVICE] Task found: {} (ID: {})", tache.getNom(), tache.getId());

                com.mission.simeg.Entites.Utilisateur user = utilisateurRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
                log.debug(">>> [SERVICE] User found: {} {}", user.getPrenom(), user.getNom());

                com.mission.simeg.Entites.Commentaire comment = new com.mission.simeg.Entites.Commentaire();
                comment.setText(text);
                comment.setTache(tache);
                comment.setAuthor(user);
                comment.setCreatedAt(java.time.LocalDateTime.now());

                log.info(">>> [SERVICE] Attempting to save comment...");
                com.mission.simeg.Entites.Commentaire saved = commentaireRepository.save(comment);
                log.info(">>> [SERVICE] Comment saved successfully. ID: {}", saved.getId());

                // History
                if (tache.getProjet() != null) {
                        log.info(">>> [SERVICE] Logging project history...");
                        String userName = user.getPrenom() + " " + user.getNom();
                        saveProjectHistory(tache.getProjet(),
                                        com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_COMMENT,
                                        "Comment added to task '" + tache.getNom() + "'",
                                        userName);
                } else {
                        log.warn(">>> [SERVICE] Task has no project. Skipping project history.");
                }

                log.debug(">>> [SERVICE] Building DTO response...");
                return mapToCommentDTO(saved);
        }

        @Override
        public com.mission.simeg.DTO.CommentaireDTO updateComment(Long commentId, String text) {
                com.mission.simeg.Entites.Commentaire comment = commentaireRepository.findById(commentId)
                                .orElseThrow(() -> new RuntimeException("Comment not found"));
                comment.setText(text);
                comment.setCreatedAt(java.time.LocalDateTime.now()); // Update time as well
                com.mission.simeg.Entites.Commentaire saved = commentaireRepository.save(comment);
                return mapToCommentDTO(saved);
        }

        @Override
        public void deleteComment(Long commentId) {
                commentaireRepository.deleteById(commentId);
        }

        private com.mission.simeg.DTO.CommentaireDTO mapToCommentDTO(com.mission.simeg.Entites.Commentaire comment) {
                return com.mission.simeg.DTO.CommentaireDTO.builder()
                                .id(comment.getId())
                                .text(comment.getText())
                                .createdAt(comment.getCreatedAt())
                                .author(com.mission.simeg.DTO.CommentaireDTO.AuthorDTO.builder()
                                                .id(comment.getAuthor().getId())
                                                .nom(comment.getAuthor().getNom())
                                                .prenom(comment.getAuthor().getPrenom())
                                                .profileImage(comment.getAuthor().getProfileImage())
                                                .build())
                                .build();
        }

        @Override
        public List<List<SousTache>> getValidatedChecklistsByUser(long userId) {
                // return tacheRepository.findvalidatedChecklistsByUser(userId);
                return null;
        }

        private void saveProjectHistory(com.mission.simeg.Entites.Projet projet,
                        com.mission.simeg.Entites.Enum.TypeHistoriqueProjet type, String action, String acteur) {
                com.mission.simeg.Entites.ProjetHistorique history = new com.mission.simeg.Entites.ProjetHistorique();
                history.setProjet(projet);
                history.setType(type);
                history.setAction(action);
                history.setDate(new java.util.Date());
                history.setActeur(acteur);
                projetHistoriqueRepository.save(history);
        }

        private void saveTaskHistory(Tache tache, String action, String description) {
                try {
                        com.mission.simeg.Entites.TacheHistory history = new com.mission.simeg.Entites.TacheHistory();
                        history.setTache(tache);
                        history.setAction(action);
                        history.setDescription(description);

                        // Get current user
                        com.mission.simeg.Entites.Utilisateur currentUser = getCurrentUser();
                        history.setModifiedBy(currentUser);

                        tacheHistoryRepository.save(history);
                        log.info("Task history saved: {} - {}", action, description);
                } catch (Exception e) {
                        log.error("Failed to save task history: {}", e.getMessage());
                }
        }

        private com.mission.simeg.Entites.Utilisateur getCurrentUser() {
                try {
                        Object principal = org.springframework.security.core.context.SecurityContextHolder.getContext()
                                        .getAuthentication().getPrincipal();
                        if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                                String username = ((org.springframework.security.core.userdetails.UserDetails) principal)
                                                .getUsername();
                                return utilisateurRepository.findByEmail(username).orElse(null);
                        }
                        return null;
                } catch (Exception e) {
                        return null;
                }
        }

        private String getCurrentUserName() {
                try {
                        Object principal = org.springframework.security.core.context.SecurityContextHolder.getContext()
                                        .getAuthentication().getPrincipal();
                        if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                                String username = ((org.springframework.security.core.userdetails.UserDetails) principal)
                                                .getUsername();
                                com.mission.simeg.Entites.Utilisateur user = utilisateurRepository
                                                .findByEmail(username).orElse(null);
                                if (user != null) {
                                        return user.getPrenom() + " " + user.getNom();
                                }
                                return username;
                        }
                        return "System";
                } catch (Exception e) {
                        return "System";
                }
        }
}
