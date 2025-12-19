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
        return savedUser;
    }

    @Override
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
    public List<Utilisateur> getAllUtilisateurs() {
        List<Utilisateur> users = utilisateurRepository.findAll();
        users.forEach(this::populateProfileImage);
        return users;
    }

    @Override
    public Utilisateur updateUtilisateur(Long id, Utilisateur utilisateur) {
        System.out.println("=== UPDATE USER DEBUG ===");
        System.out.println("Updating user ID: " + id);
        System.out.println("Incoming Department: " + utilisateur.getDepartement());

        Optional<Utilisateur> optionalUtilisateur = utilisateurRepository.findById(id);
        if (optionalUtilisateur.isPresent()) {
            Utilisateur existingUtilisateur = optionalUtilisateur.get();

            // Security Check: Prevent modification of Super Admin
            if ("vermeghelp@gmail.com".equals(existingUtilisateur.getEmail())) {
                throw new RuntimeException("Security Alert: You cannot modify the Super Admin account.");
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
    public void deleteUtilisateur(Long id) {
        Optional<Utilisateur> user = utilisateurRepository.findById(id);
        if (user.isPresent() && "vermeghelp@gmail.com".equals(user.get().getEmail())) {
            throw new RuntimeException("Security Alert: You cannot delete the Super Admin account.");
        }
        utilisateurRepository.deleteById(id);
    }

    @Override
    public long countUtilisateur() {
        return utilisateurRepository.count();
    }

    private void populateProfileImage(Utilisateur user) {
        if (user.getProfileImage() == null || user.getProfileImage().isEmpty()) {
            boolean hasFile = fileRepository.findByUserId(user.getId()).isPresent();
            if (hasFile) {
                // Note: In real prod, use a config property for the base URL.
                String downloadUrl = "http://localhost:8082/api/utilisateur/downloadFile/" + user.getId();
                user.setProfileImage(downloadUrl);
            }
        }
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
