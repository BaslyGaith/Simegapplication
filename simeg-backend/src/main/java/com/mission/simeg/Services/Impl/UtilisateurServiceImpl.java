package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Auth.RegisterRequest;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.UtilisateurService;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@AllArgsConstructor
public class UtilisateurServiceImpl implements UtilisateurService {
    private final UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Repositories.FileRepository fileRepository;
    private final com.mission.simeg.Repositories.TacheRepository tacheRepository;
    private final com.mission.simeg.Services.EmailService emailService;
    // Using @Lazy to break potential circular dependency
    @org.springframework.context.annotation.Lazy
    private final com.mission.simeg.Services.Projet.EquipeService equipeService;
    private final com.mission.simeg.Services.NotificationService notificationService;
    private final com.mission.simeg.Repositories.PresenceRepository presenceRepository;
    private final com.mission.simeg.Repositories.LeaveRequestRepository leaveRequestRepository;
    private final com.mission.simeg.Repositories.EvaluationRepository evaluationRepository;
    private final com.mission.simeg.Repositories.ObjectifRepository objectifRepository;
    private final com.mission.simeg.Repositories.EquipeRepository equipeRepository;
    private final com.mission.simeg.Repositories.CommentaireRepository commentaireRepository;
    private final com.mission.simeg.Repositories.NotificationRepository notificationRepository;
    private final com.mission.simeg.Repositories.NotificationSettingsRepository notificationSettingsRepository;
    private final com.mission.simeg.Repositories.MessageRepository messageRepository;
    private final com.mission.simeg.Repositories.TacheHistoryRepository tacheHistoryRepository;
    PasswordEncoder passwordEncoder;

    @Override
    public Utilisateur saveUtilisateur(Utilisateur utilisateur) {
        // Security Check: Ensure email is unique
        if (utilisateurRepository.findByEmail(utilisateur.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists: " + utilisateur.getEmail());
        }
        utilisateur.setPassword(passwordEncoder.encode(utilisateur.getPassword()));
        Utilisateur savedUser = utilisateurRepository.save(utilisateur);
        populateProfileImage(savedUser);

        // Send Welcome Email
        try {
            emailService.sendWelcomeEmail(savedUser);
        } catch (Exception e) {
            System.err.println("Note: Welcome email could not be sent. " + e.getMessage());
        }

        return savedUser;
    }

    @Override
    @org.springframework.cache.annotation.Cacheable(value = "users", key = "#id")
    public Utilisateur getUtilisateurById(Long id) {
        Optional<Utilisateur> utilisateurOptional = utilisateurRepository.findById(id);
        if (utilisateurOptional.isPresent()) {
            Utilisateur user = utilisateurOptional.get();
            populateProfileImage(user);
            return user;
        }
        return null;
    }

    @Override
    @org.springframework.cache.annotation.Cacheable(value = "users", key = "#email")
    public Utilisateur getUtilisateurByEmail(String email) {
        Optional<Utilisateur> utilisateurOptional = utilisateurRepository.findByEmail(email);
        if (utilisateurOptional.isPresent()) {
            Utilisateur user = utilisateurOptional.get();
            populateProfileImage(user);
            return user;
        }
        return null;
    }

    @Override
    @org.springframework.cache.annotation.Cacheable(value = "users_list")
    public List<Utilisateur> getAllUtilisateurs() {
        List<Utilisateur> users = utilisateurRepository.findAll();
        users.forEach(this::populateProfileImage);
        return users;
    }

    @Override
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public Utilisateur updateUtilisateur(Long id, Utilisateur utilisateur) {
        System.out.println("=== UPDATE USER DEBUG ===");
        System.out.println("Updating user ID: " + id);
        System.out.println("Incoming Department: " + utilisateur.getDepartement());

        Optional<Utilisateur> optionalUtilisateur = utilisateurRepository.findById(id);
        if (optionalUtilisateur.isPresent()) {
            Utilisateur existingUtilisateur = optionalUtilisateur.get();

            // Security Check: Prevent modification of Super Admin
            if ("vermeghelp@gmail.com".equals(existingUtilisateur.getEmail()) ||
                    "mohamedgaithb@gmail.com".equals(existingUtilisateur.getEmail())) {
                throw new RuntimeException("Security Alert: You cannot modify this protected account.");
            }

            // Notification Checks
            if ((utilisateur.getNom() != null && !utilisateur.getNom().equals(existingUtilisateur.getNom())) ||
                    (utilisateur.getPrenom() != null
                            && !utilisateur.getPrenom().equals(existingUtilisateur.getPrenom()))) {
                notificationService.createNotification(id,
                        "Your name has been updated to: " + utilisateur.getPrenom() + " " + utilisateur.getNom(),
                        "PROFILE");
            }

            if (utilisateur.getDepartement() != null
                    && !utilisateur.getDepartement().equals(existingUtilisateur.getDepartement())) {
                notificationService.createNotification(id,
                        "Your department has been updated to: " + utilisateur.getDepartement(), "PROFILE");
            }

            existingUtilisateur.setNom(utilisateur.getNom());

            // Security Check: Only ADMIN can change the Role (Type)
            if (utilisateur.getType() != null && !utilisateur.getType().equals(existingUtilisateur.getType())) {
                org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                        .getContext().getAuthentication();
                boolean isAdmin = auth.getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ADMINISTRATEUR"));

                if (!isAdmin) {
                    throw new RuntimeException("Unauthorized: Only Administrators can change user roles.");
                }
                existingUtilisateur.setType(utilisateur.getType());
            }

            existingUtilisateur.setPrenom(utilisateur.getPrenom());

            // Security Check: Prevent email changes (could be used to hijack accounts)
            if (!existingUtilisateur.getEmail().equals(utilisateur.getEmail())) {
                throw new RuntimeException("Security Alert: Email address cannot be changed.");
            }

            // Only update and encode password if it's a new value
            if (utilisateur.getPassword() != null && !utilisateur.getPassword().isEmpty()
                    && !utilisateur.getPassword().equals(existingUtilisateur.getPassword())) {
                existingUtilisateur.setPassword(passwordEncoder.encode(utilisateur.getPassword()));
            }

            existingUtilisateur.setPoste(utilisateur.getPoste());

            // Update Supervisor (Org Chart)
            if (utilisateur.getSupervisor() != null) {
                // Fetch the actual supervisor entity from DB to ensure it's managed
                Utilisateur supervisorEntity = utilisateurRepository.findById(utilisateur.getSupervisor().getId())
                        .orElse(null);

                // If the supervisor ID is different or it wasn't set before
                if (existingUtilisateur.getSupervisor() == null
                        || (supervisorEntity != null
                                && !existingUtilisateur.getSupervisor().getId().equals(supervisorEntity.getId()))) {

                    // Validation: Cannot add inactive user to hierarchy
                    // Check if the user is currently inactive OR if the update request is setting
                    // them to inactive
                    if (!existingUtilisateur.isStatus() && !utilisateur.isStatus()) {
                        throw new RuntimeException("Cannot assign supervisor: User is inactive.");
                    }

                    try {
                        notificationService.createNotification(id,
                                "You have been assigned a new position in the Organization Chart.", "ORG_CHART");
                    } catch (Exception e) {
                        System.err.println("Notification failed: " + e.getMessage());
                    }
                    existingUtilisateur.setSupervisor(supervisorEntity);
                }
            } else {
                // If supervisor is explicitly null in request, maybe we should remove it?
                // Currently only removing if logic elsewhere dictates, but request might want
                // to clear it.
                // existingUtilisateur.setSupervisor(null);
            }

            // Handle Status Change Logic (Active -> Inactive)
            if (existingUtilisateur.isStatus() && !utilisateur.isStatus()) {
                System.out.println("User " + id + " is being deactivated. Triggering cleanup actions.");

                // 0. Notify Supervisor (Must be done before removing from Org Chart)
                if (existingUtilisateur.getSupervisor() != null) {
                    try {
                        System.out
                                .println("DEBUG: Supervisor found ID: " + existingUtilisateur.getSupervisor().getId());
                        String message = "Your subordinate " + existingUtilisateur.getPrenom() + " "
                                + existingUtilisateur.getNom() + " has been deactivated.";
                        notificationService.createNotification(existingUtilisateur.getSupervisor().getId(), message,
                                "ORG_CHART");
                    } catch (Exception e) {
                        System.err.println("Supervisor notification failed: " + e.getMessage());
                    }
                }

                // 1. Notify Task Creators
                try {
                    List<com.mission.simeg.Entites.Tache> tasks = tacheRepository.findTacheByMembresId(id);
                    for (com.mission.simeg.Entites.Tache task : tasks) {
                        if (task.getCreatedBy() != null) {
                            String subject = "Action Required: Task Assignee Inactive";
                            String body = "Hello,\n\n" +
                                    "The user " + existingUtilisateur.getPrenom() + " " + existingUtilisateur.getNom() +
                                    " (assigned to task '" + task.getNom() + "') is now inactive.\n" +
                                    "Please reassign this task to another active member.\n\n" +
                                    "Best regards,\nSIMEG System";
                            try {
                                emailService.sendSimpleEmail(task.getCreatedBy().getEmail(), subject, body);
                            } catch (Exception e) {
                                System.err.println("Failed to send notification email: " + e.getMessage());
                            }
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Task reassignment notification failed: " + e.getMessage());
                }

                // 2. Remove from Org Chart (Unassign from supervisor)
                existingUtilisateur.setSupervisor(null);

                // 3. Remove from Project Teams
                try {
                    List<com.mission.simeg.Entites.Equipe> userTeams = equipeService.getTeamsByUserId(id);
                    for (com.mission.simeg.Entites.Equipe team : userTeams) {
                        equipeService.deleteUser(team.getId(), id);
                    }
                } catch (Exception e) {
                    System.err.println("Error removing user from teams: " + e.getMessage());
                }
            }

            existingUtilisateur.setStatus(utilisateur.isStatus());

            // Fix: Update Profile Image and Department
            existingUtilisateur.setProfileImage(utilisateur.getProfileImage());
            existingUtilisateur.setDepartement(utilisateur.getDepartement());

            Utilisateur updatedUser = utilisateurRepository.save(existingUtilisateur);
            populateProfileImage(updatedUser);
            return updatedUser;
        } else {
            return null;
        }
    }

    @Override
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    @org.springframework.transaction.annotation.Transactional
    public void deleteUtilisateur(Long id) {
        System.out.println("=== DELETE USER DEBUG (Service) ===");
        System.out.println("Attempting to delete user ID: " + id);

        Optional<Utilisateur> userOpt = utilisateurRepository.findById(id);
        if (userOpt.isPresent()) {
            Utilisateur user = userOpt.get();

            // 1. Security Check: Protected accounts (Keep only the absolute root)
            if ("vermeghelp@gmail.com".equals(user.getEmail())) {
                System.err.println("Stop: Attempted to delete protected account: " + user.getEmail());
                throw new RuntimeException("Security Alert: You cannot delete this protected account.");
            }

            // 2. Cleanup: Unassign from Teams (where member)
            try {
                if (user.getEquipes() != null) {
                    for (com.mission.simeg.Entites.Equipe team : new java.util.ArrayList<>(user.getEquipes())) {
                        team.getMembres().remove(user);
                        equipeRepository.save(team);
                    }
                }
            } catch (Exception e) {
                System.err.println("Error unlinking from teams members: " + e.getMessage());
            }

            // 3. Cleanup: Nullify Chef & Director in Managed Teams
            try {
                List<com.mission.simeg.Entites.Equipe> managedTeams = equipeRepository.findAll();
                managedTeams.stream()
                        .filter(t -> (t.getChef() != null && t.getChef().getId().equals(id)) ||
                                (t.getDirector() != null && t.getDirector().getId().equals(id)))
                        .forEach(t -> {
                            if (t.getChef() != null && t.getChef().getId().equals(id))
                                t.setChef(null);
                            if (t.getDirector() != null && t.getDirector().getId().equals(id))
                                t.setDirector(null);
                            equipeRepository.save(t);
                        });
            } catch (Exception e) {
                System.err.println("Error unlinking from managed teams: " + e.getMessage());
            }

            // 4. Cleanup: Unassign from Tasks (Members, Participants, Supervisor, Creator)
            try {
                List<com.mission.simeg.Entites.Tache> allTasks = tacheRepository.findAll();
                allTasks.stream()
                        .filter(t -> (t.getMembres() != null && t.getMembres().stream().anyMatch(m -> m.getId().equals(id)))
                                ||
                                (t.getParticipants() != null
                                        && t.getParticipants().stream().anyMatch(p -> p.getId().equals(id)))
                                ||
                                (t.getCreatedBy() != null && t.getCreatedBy().getId().equals(id)) ||
                                (t.getSuperviser() != null && t.getSuperviser().getId().equals(id)))
                        .forEach(t -> {
                            if (t.getMembres() != null)
                                t.getMembres().removeIf(m -> m.getId().equals(id));
                            if (t.getParticipants() != null)
                                t.getParticipants().removeIf(p -> p.getId().equals(id));
                            if (t.getCreatedBy() != null && t.getCreatedBy().getId().equals(id))
                                t.setCreatedBy(null);
                            if (t.getSuperviser() != null && t.getSuperviser().getId().equals(id))
                                t.setSuperviser(null);
                            tacheRepository.save(t);
                        });
            } catch (Exception e) {
                System.err.println("Error unlinking from tasks: " + e.getMessage());
            }

            // 5. Cleanup: Org Chart (Subordinates)
            try {
                if (user.getSubordinates() != null) {
                    for (Utilisateur sub : user.getSubordinates()) {
                        sub.setSupervisor(null);
                        utilisateurRepository.save(sub);
                    }
                }
            } catch (Exception e) {
                System.err.println("Error unlinking subordinates: " + e.getMessage());
            }

            // 6. Cleanup: Org Chart (Supervisor)
            user.setSupervisor(null);

            // 10. Delete Leave Requests (where requester or approver)
            try {
                List<com.mission.simeg.Entites.LeaveRequest> requests = leaveRequestRepository.findAll();
                List<com.mission.simeg.Entites.LeaveRequest> toDelete = requests.stream()
                        .filter(r -> (r.getRequester() != null && r.getRequester().getId().equals(id)) ||
                                (r.getApprover() != null && r.getApprover().getId().equals(id)))
                        .collect(java.util.stream.Collectors.toList());
                leaveRequestRepository.deleteAll(toDelete);
            } catch (Exception e) {
                System.err.println("Error deleting leave requests: " + e.getMessage());
            }

            // 11. Delete Evaluations (where evalue or evaluateur)
            try {
                List<com.mission.simeg.Entites.Evaluation> evaluations = evaluationRepository.findAll();
                List<com.mission.simeg.Entites.Evaluation> evalsToDelete = evaluations.stream()
                        .filter(e -> (e.getEvalue() != null && e.getEvalue().getId().equals(id)) ||
                                (e.getEvaluateur() != null && e.getEvaluateur().getId().equals(id)))
                        .collect(java.util.stream.Collectors.toList());
                evaluationRepository.deleteAll(evalsToDelete);
            } catch (Exception e) {
                System.err.println("Error deleting evaluations: " + e.getMessage());
            }

            // 12. Cleanup History (TaskHistory, Message)
            try {
                // Task History: Nullify modifiedBy
                List<com.mission.simeg.Entites.TacheHistory> histories = tacheHistoryRepository.findAll();
                histories.stream()
                        .filter(h -> h.getModifiedBy() != null && h.getModifiedBy().getId().equals(id))
                        .forEach(h -> {
                            h.setModifiedBy(null);
                            tacheHistoryRepository.save(h);
                        });

                // Messages: Delete conversations
                List<com.mission.simeg.Entites.Message> messages = messageRepository.findAll();
                List<com.mission.simeg.Entites.Message> msgsToDelete = messages.stream()
                        .filter(m -> (m.getSender() != null && m.getSender().getId().equals(id)) ||
                                (m.getReceiver() != null && m.getReceiver().getId().equals(id)))
                        .collect(java.util.stream.Collectors.toList());
                messageRepository.deleteAll(msgsToDelete);
            } catch (Exception e) {
                System.err.println("Error cleaning history/messages: " + e.getMessage());
            }

            // 13. Delete Objectifs & Commentaires
            try {
                if (user.getObjectifs() != null) {
                    objectifRepository.deleteAll(user.getObjectifs());
                }
                List<com.mission.simeg.Entites.Commentaire> comments = commentaireRepository.findAll();
                List<com.mission.simeg.Entites.Commentaire> commentsToDelete = comments.stream()
                        .filter(c -> c.getAuthor() != null && c.getAuthor().getId().equals(id))
                        .collect(java.util.stream.Collectors.toList());
                commentaireRepository.deleteAll(commentsToDelete);
            } catch (Exception e) {
                System.err.println("Error deleting objectives/comments: " + e.getMessage());
            }

            // 14. Delete Notifications & Presence
            try {
                notificationRepository.deleteByUserId(id);
                notificationSettingsRepository.deleteByUserId(id);
                if (user.getPresences() != null) {
                    presenceRepository.deleteAll(user.getPresences());
                }
                fileRepository.findByUserIdAndCategory(id, "PROFILE").ifPresent(f -> fileRepository.delete(f));
            } catch (Exception e) {
                System.err.println("Error deleting transient data: " + e.getMessage());
            }

            // 15. Actual Physical Deletion
            System.out.println("Processing final deletion for ID: " + id);
            utilisateurRepository.delete(user);
            System.out.println("User deleted successfully.");
        } else {
            System.err.println("Delete failed: User not found with ID: " + id);
            throw new RuntimeException("User not found");
        }
    }

    @Override
    public long countUtilisateur() {
        return utilisateurRepository.count();
    }

    private void populateProfileImage(Utilisateur user) {
        if (user.getProfileImage() == null || user.getProfileImage().isEmpty()) {
            boolean hasFile = fileRepository.findByUserIdAndCategory(user.getId(), "PROFILE").isPresent();
            if (hasFile) {
                // Note: In real prod, use a config property for the base URL.
                String downloadUrl = "http://localhost:8082/api/utilisateur/downloadFile/" + user.getId();
                user.setProfileImage(downloadUrl);
            }
        }
    }

    @Override
    @org.springframework.cache.annotation.Cacheable(value = "org_chart", key = "#supervisorId")
    public List<Utilisateur> getUtilisateursBySupervisor(Long supervisorId) {
        List<Utilisateur> users = utilisateurRepository.findBySupervisorId(supervisorId);
        users.forEach(this::populateProfileImage);
        return users;
    }
}
// get the current loogin user
// Object principal =
// SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
// if(principal instanceof UserDetails){
// UserDetails userDetails = (UserDetails) principal;
// String username = userDetails.getUsername();
//// use username or userDetails as needed
// }else{
// String username = principal.toString();
//// handle cases where the principal is not an instance of UserDetails
// }
