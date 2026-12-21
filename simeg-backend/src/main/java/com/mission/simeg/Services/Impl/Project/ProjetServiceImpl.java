package com.mission.simeg.Services.Impl.Project;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import com.mission.simeg.Services.Projet.ProjetService;
import com.mission.simeg.Exceptions.UnauthorizedAccessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.List;
import com.mission.simeg.Entites.ProjetHistorique;
import com.mission.simeg.Entites.Enum.TypeHistoriqueProjet;
import com.mission.simeg.Repositories.ProjetHistoriqueRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Entites.Enum.TacheStatus;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class ProjetServiceImpl implements ProjetService {
    private static final Logger logger = LoggerFactory.getLogger(ProjetServiceImpl.class);
    private final ProjetRepository projectRepository;
    private final EquipeRepository equipeRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;
    private final ProjetHistoriqueRepository projetHistoriqueRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    @Transactional
    public Projet addProjet(Long teamId, Projet p) {
        // Check permission to create project
        Utilisateur currentUser = getCurrentUserEntity();
        if (currentUser == null) {
            logger.warn("[PROJECT CREATE DENIED] No authenticated user found");
            throw new UnauthorizedAccessException("Unauthorized: You must be logged in to create a project");
        }

        TypeUser role = currentUser.getType();

        // Only these roles can create projects
        if (role != TypeUser.ADMINISTRATEUR && role != TypeUser.RH &&
                role != TypeUser.DIRECTOR && role != TypeUser.FINANCIAL && role != TypeUser.MANAGER) {
            logger.warn("[PROJECT CREATE DENIED] User {} (Role: {}) attempted to create a project",
                    currentUser.getEmail(), role);
            throw new UnauthorizedAccessException(
                    "You don't have permission to create projects. Only administrators, directors, managers, RH, and financial roles can create projects.");
        }

        logger.info("[PROJECT CREATE] User {} (Role: {}) is creating a new project: '{}'",
                currentUser.getEmail(), role, p.getProjectName());

        Equipe team = null;
        if (teamId != null) {
            team = equipeRepository.findById(teamId).orElseThrow(() -> new RuntimeException("Team not found"));

            // Allow assignment to Inactive, but set status to ON_HOLD
            if (com.mission.simeg.Entites.Enum.EquipeStatus.INACTIVE.equals(team.getStatus()) || 
                com.mission.simeg.Entites.Enum.EquipeStatus.DISSOLVED.equals(team.getStatus())) {
                p.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ON_HOLD);
            } else {
                p.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ACTIVE);
            }
            p.setTeam(team);
        } else {
            p.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.OPEN);
        }

        if (p.getStartDate() == null) {
            p.setStartDate(java.time.LocalDate.now());
        }

        Projet project = projectRepository.save(p);

        saveHistory(project, TypeHistoriqueProjet.CREATION, "Project Create", getCurrentUserName());

        if (team != null) {
            team.addProject(project);
            equipeRepository.save(team);

            // Notify Admins
            notificationService.notifyAdmins("New project created: " + project.getProjectName(), "PROJECT");

            // Notify Team Chef and Director
            if (team.getChef() != null) {
                notificationService.createNotification(team.getChef().getId(),
                        "New project assigned to your team: " + project.getProjectName(), "PROJECT");
            }
            if (team.getDirector() != null) {
                notificationService.createNotification(team.getDirector().getId(),
                        "New project created in your department: " + project.getProjectName(), "PROJECT");
            }

            // Notify Team Members
            if (team.getMembres() != null) {
                for (com.mission.simeg.Entites.Utilisateur member : team.getMembres()) {
                    boolean isChef = team.getChef() != null && member.getId() == team.getChef().getId();
                    boolean isDirector = team.getDirector() != null && member.getId() == team.getDirector().getId();

                    if (!isChef && !isDirector) {
                        notificationService.createNotification(member.getId(),
                                "New project assigned to your team: " + project.getProjectName(), "PROJECT");
                    }
                }
            }
        } else {
            // Notify Admins only (Unassigned project)
            notificationService.notifyAdmins("New unassigned project created: " + project.getProjectName(), "PROJECT");
        }

        return project;
    }

    @Override
    @Transactional
    public Projet updateProjet(Long projectId, Projet project) {
        if (projectId == null) {
            throw new IllegalArgumentException("Project ID cannot be null");
        }
        Projet existingProject = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        // Permission check
        Utilisateur currentUser = getCurrentUserEntity();
        if (currentUser == null) {
            throw new UnauthorizedAccessException("Unauthorized: You must be logged in to update a project");
        }

        TypeUser role = currentUser.getType();
        boolean isElevated = role == TypeUser.ADMINISTRATEUR || role == TypeUser.RH ||
                role == TypeUser.DIRECTOR || role == TypeUser.FINANCIAL || role == TypeUser.MANAGER;

        // Special case: check if user is the chef/director of the current project's
        // team
        boolean isTeamLead = false;
        if (existingProject.getTeam() != null) {
            if (existingProject.getTeam().getChef() != null
                    && existingProject.getTeam().getChef().getId().equals(currentUser.getId())) {
                isTeamLead = true;
            }
            if (existingProject.getTeam().getDirector() != null
                    && existingProject.getTeam().getDirector().getId().equals(currentUser.getId())) {
                isTeamLead = true;
            }
        }

        if (!isElevated && !isTeamLead) {
            throw new UnauthorizedAccessException("You don't have permission to update this project.");
        }

        com.mission.simeg.Entites.Enum.ProjetStatus oldStatus = existingProject.getStatus();
        Equipe oldTeam = existingProject.getTeam();

        // Check if dates are changing
        boolean startDateChanged = (project.getStartDate() != null
                && !project.getStartDate().equals(existingProject.getStartDate()));
        boolean endDateChanged = (project.getEndDate() != null
                && !project.getEndDate().equals(existingProject.getEndDate()));

        if ((startDateChanged || endDateChanged) && existingProject.getTaches() != null
                && !existingProject.getTaches().isEmpty()) {
            boolean hasActiveTasks = existingProject.getTaches().stream()
                    .anyMatch(t -> t.getStatus() == TacheStatus.IN_PROGRESS);

            if (hasActiveTasks) {
                throw new RuntimeException(
                        "Cannot change project dates while there are tasks in 'In Progress' status. Please complete or cancel them first.");
            }
        }

        // Update fields
        existingProject.setProjectName(project.getProjectName());
        existingProject.setProjectDesc(project.getProjectDesc());
        existingProject.setStartDate(project.getStartDate());
        existingProject.setEndDate(project.getEndDate());
        existingProject.setStatus(project.getStatus());

        // Re-open logic: If project was CLOSED/DONE but due date is extended to the
        // future, move back to ACTIVE
        java.time.LocalDate newEndDate = existingProject.getEndDate();
        java.time.LocalDate today = java.time.LocalDate.now();
        if (com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED.equals(oldStatus)
                && newEndDate != null && newEndDate.isAfter(today)) {

            // Only auto-reopen if the user didn't manually pick a different terminal status
            if (com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED.equals(existingProject.getStatus())) {
                existingProject.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ACTIVE);
                saveHistory(existingProject, TypeHistoriqueProjet.MODIFICATION,
                        "Project Re-opened (End Date extended to future)", getCurrentUserName());
                logger.info("[PROJECT RE-OPEN] Project '{}' automatically set to ACTIVE due to date extension",
                        existingProject.getProjectName());
            }
        }

        // Update Relationship with Team if team is provided
        if (project.getTeam() != null && project.getTeam().getId() > 0) {
            Equipe newTeam = equipeRepository.findById(project.getTeam().getId())
                    .orElseThrow(() -> new RuntimeException("New team not found"));

            long oldTeamId = oldTeam != null ? oldTeam.getId() : -1;

            if (newTeam.getId() != oldTeamId) { // Team changed
                // we should probably warn or block. User request: "director or the admin can
                // change the team assigned"
                // implying they want to MOVE it to an ACTIVE team.
                if (com.mission.simeg.Entites.Enum.EquipeStatus.INACTIVE.equals(newTeam.getStatus())
                        || com.mission.simeg.Entites.Enum.EquipeStatus.DISSOLVED.equals(newTeam.getStatus())) {
                    throw new RuntimeException("Cannot assign project to an inactive team");
                }
                existingProject.setTeam(newTeam);
            }
        } else if (project.getTeam() == null && existingProject.getTeam() != null) {
            // If the incoming project has no team, but existing one does, remove the team
            existingProject.setTeam(null);
        }

        Projet updatedProject = projectRepository.save(existingProject);

        saveHistory(updatedProject, TypeHistoriqueProjet.MODIFICATION, "Project Updated", getCurrentUserName());

        // Check if status changed
        if (oldStatus != null && !oldStatus.equals(updatedProject.getStatus())) {
            String message = "Project '" + updatedProject.getProjectName() + "' status changed from " + oldStatus
                    + " to "
                    + updatedProject.getStatus();
            String title = "Project Status Update";

            // 1. Notify Admins
            notificationService.notifyAdmins(message, title);

            // 2. Notify Team Stakeholders (if team exists)
            if (updatedProject.getTeam() != null) {
                Equipe team = updatedProject.getTeam();

                // Notify Director
                if (team.getDirector() != null) {
                    notificationService.createNotification(team.getDirector().getId(), message, title);
                }

                // Notify Manager (Chef)
                if (team.getChef() != null) {
                    notificationService.createNotification(team.getChef().getId(), message, title);
                }
            }

        }
        saveHistory(updatedProject, TypeHistoriqueProjet.P_STATUS,
                "Status changed from " + oldStatus + " to " + updatedProject.getStatus(), getCurrentUserName());

        return updatedProject;
    }

    @Override
    public void deleteProjet(Long projectId) {
        if (projectId == null) {
            throw new IllegalArgumentException("Project ID cannot be null");
        }
        Projet project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (project.isNonRemovable()) {
            throw new RuntimeException(
                    "This project is critical for system operation (Global Support) and cannot be deleted.");
        }

        // Constraint: Can only delete if OPEN
        // User Request: "we can only delate via this ... when he is open else we can't
        // delate it from application"
        // Adjusting logic to allow deletion only if OPEN or maybe just Created state
        com.mission.simeg.Entites.Enum.ProjetStatus status = project.getStatus();
        if (status != null && status != com.mission.simeg.Entites.Enum.ProjetStatus.OPEN) {
            throw new RuntimeException("Cannot delete project. Only projects with 'OPEN' status can be deleted.");
        }

        List<ProjetHistorique> history = projetHistoriqueRepository.findByProjetIdOrderByDateDesc(projectId);
        if (history != null && !history.isEmpty()) {
            projetHistoriqueRepository.deleteAll(history);
        }

        projectRepository.delete(project);
    }

    @Override
    @Transactional
    public com.mission.simeg.DTO.ProjectDetailsDTO getProjetById(Long projectId) {
        logger.info("[ACCESS CHECK] User attempting to access project ID: {}", projectId);

        // Use custom query to fetch project with team and members
        Projet projet = projectRepository.findByIdWithTeamAndMembers(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + projectId));

        // Check access permission
        Utilisateur currentUser = getCurrentUserEntity();
        if (currentUser == null) {
            logger.warn("[ACCESS DENIED] No authenticated user found");
            throw new UnauthorizedAccessException("Unauthorized access");
        }

        logger.info("[ACCESS CHECK] User: {} (ID: {}, Role: {})",
                currentUser.getEmail(), currentUser.getId(), currentUser.getType());

        TypeUser role = currentUser.getType();

        // Full access roles
        if (role == TypeUser.ADMINISTRATEUR || role == TypeUser.RH || role == TypeUser.DIRECTOR
                || role == TypeUser.FINANCIAL) {
            logger.info("[ACCESS GRANTED] User has full access role: {}", role);
            return convertToProjectDetailsDTO(projet);
        }

        // For other roles, check if user is member of the project's team
        if (projet.getTeam() != null) {
            logger.info("[ACCESS CHECK] Checking membership in team: {} (ID: {})",
                    projet.getTeam().getNom(), projet.getTeam().getId());

            boolean isMember = false;

            // Check if user is in members list
            if (projet.getTeam().getMembres() != null) {
                isMember = projet.getTeam().getMembres().stream()
                        .anyMatch(m -> m.getId().equals(currentUser.getId()));
                logger.info("[ACCESS CHECK] Is in members list: {}", isMember);
            }

            // Check if user is the Chef (Manager) of the team
            if (!isMember && projet.getTeam().getChef() != null) {
                if (projet.getTeam().getChef().getId().equals(currentUser.getId())) {
                    isMember = true;
                    logger.info("[ACCESS CHECK] User is team chef");
                }
            }

            if (!isMember) {
                logger.warn("[ACCESS DENIED] User {} is not a member of team {}",
                        currentUser.getEmail(), projet.getTeam().getNom());
                throw new UnauthorizedAccessException("You don't have permission to access this project");
            }

            logger.info("[ACCESS GRANTED] User is member of project team");
        } else {
            // Projects without teams are only accessible to admins/directors
            logger.warn("[ACCESS DENIED] Project has no team and user doesn't have elevated privileges");
            throw new UnauthorizedAccessException("You don't have permission to access this project");
        }

        sanitizeProjectStatus(projet);
        return convertToProjectDetailsDTO(projet);
    }

    private com.mission.simeg.DTO.ProjectDetailsDTO convertToProjectDetailsDTO(Projet projet) {
        com.mission.simeg.DTO.ProjectDetailsDTO.ProjectDetailsDTOBuilder dtoBuilder = com.mission.simeg.DTO.ProjectDetailsDTO
                .builder()
                .id(projet.getId())
                .projectName(projet.getProjectName())
                .projectDesc(projet.getProjectDesc())
                .status(projet.getStatus() != null ? projet.getStatus().name() : null)
                .startDate(projet.getStartDate())
                .endDate(projet.getEndDate());

        // Map team if exists
        if (projet.getTeam() != null) {
            Equipe team = projet.getTeam();
            com.mission.simeg.DTO.ProjectDetailsDTO.TeamDTO teamDTO = com.mission.simeg.DTO.ProjectDetailsDTO.TeamDTO
                    .builder()
                    .id(team.getId())
                    .nom(team.getNom())
                    .chef(team.getChef() != null ? convertToUserDTO(team.getChef()) : null)
                    .director(team.getDirector() != null ? convertToUserDTO(team.getDirector()) : null)
                    .membres(team.getMembres() != null ? team.getMembres().stream().map(this::convertToUserDTO).toList()
                            : new ArrayList<>())
                    .build();
            dtoBuilder.team(teamDTO);
        }

        // Map tasks if exist
        if (projet.getTaches() != null) {
            dtoBuilder.taches(projet.getTaches().stream().map(this::convertToTaskDTO).toList());
        }

        return dtoBuilder.build();
    }

    private com.mission.simeg.DTO.ProjectDetailsDTO.UserDTO convertToUserDTO(
            com.mission.simeg.Entites.Utilisateur user) {
        return com.mission.simeg.DTO.ProjectDetailsDTO.UserDTO.builder()
                .id(user.getId())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .email(user.getEmail())
                .poste(user.getPoste())
                .profileImage(user.getProfileImage())
                .build();
    }

    private com.mission.simeg.DTO.ProjectDetailsDTO.TaskDTO convertToTaskDTO(Tache task) {
        return com.mission.simeg.DTO.ProjectDetailsDTO.TaskDTO.builder()
                .id(task.getId())
                .nom(task.getNom())
                .description(task.getDescription())
                .status(task.getStatus() != null ? task.getStatus().toString() : null)
                .priority(task.getPriority())
                .dateDebut(task.getDateDebut())
                .dateFin(task.getDateFin())
                .progress(task.getProgress())
                .membres(task.getMembres() != null ? task.getMembres().stream().map(this::convertToUserDTO).toList()
                        : new ArrayList<>())
                .build();
    }

    @Override
    public Projet getProjet(Long projectId) {
        // Use custom query to fetch project with team and members
        return projectRepository.findByIdWithTeamAndMembers(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + projectId));
    }

    private void sanitizeProjectStatus(Projet project) {
        com.mission.simeg.Entites.Enum.ProjetStatus currentStatus = project.getStatus();
        boolean statusChanged = false;
        com.mission.simeg.Entites.Enum.ProjetStatus oldStatus = currentStatus;

        // Auto-completion logic: Check if all tasks are done and due date has passed
        List<Tache> tasks = project.getTaches();
        boolean allTasksDone = false;
        if (tasks != null && !tasks.isEmpty()) {
            allTasksDone = tasks.stream()
                    .allMatch(t -> t.getStatus() == TacheStatus.RESOLVED);
        }

        java.time.LocalDate today = java.time.LocalDate.now();
        boolean pastDueDate = project.getEndDate() != null
                && (project.getEndDate().isBefore(today) || project.getEndDate().isEqual(today));

        // 1. Auto-closure logic: If all tasks are finished AND the due date is
        // reached/passed, mark as CLOSED
        if (allTasksDone && pastDueDate && currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED) {
            project.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED);
            statusChanged = true;
        }

        // 2. Overdue Alert Logic: If project is past deadline and tasks are NOT
        // finished
        if (!allTasksDone && pastDueDate && currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED) {
            // Check history to avoid duplicate alerts
            boolean alreadyAlerted = projetHistoriqueRepository.findByProjetIdOrderByDateDesc(project.getId()).stream()
                    .anyMatch(h -> "OVERDUE_ALERT".equals(h.getAction()));

            if (!alreadyAlerted) {
                String message = "⚠️ Project ALERT: '" + project.getProjectName() + "' passed its deadline ("
                        + project.getEndDate() + ") with incomplete tasks.";
                if (project.getTeam() != null) {
                    Equipe team = project.getTeam();
                    if (team.getChef() != null) {
                        notificationService.createNotification(team.getChef().getId(), message, "PROJECT");
                    }
                    if (team.getDirector() != null) {
                        notificationService.createNotification(team.getDirector().getId(), message, "PROJECT");
                    }
                }
                saveHistory(project, TypeHistoriqueProjet.MODIFICATION, "OVERDUE_ALERT", "System Logic");
            }
        }

        // 3. Fallback Sanitization (Team Status)
        if (!statusChanged) {
            if (project.getTeam() == null) {
                if (currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.OPEN
                        && currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED) {
                    project.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.OPEN);
                    statusChanged = true;
                }
            } else {
                Equipe team = project.getTeam();
                if (com.mission.simeg.Entites.Enum.EquipeStatus.INACTIVE.equals(team.getStatus())
                        || com.mission.simeg.Entites.Enum.EquipeStatus.DISSOLVED.equals(team.getStatus())) {
                    if (currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.ON_HOLD
                            && currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED) {
                        project.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ON_HOLD);
                        statusChanged = true;
                    }
                } else {
                    // If team is active, project should be ACTIVE unless it is already DONE/CLOSED
                    if (currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.CLOSED
                            && currentStatus != com.mission.simeg.Entites.Enum.ProjetStatus.ACTIVE) {
                        project.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ACTIVE);
                        statusChanged = true;
                    }
                }
            }
        }

        if (statusChanged) {
            System.out.println(">>> DEBUG: Sanitizing Project '" + project.getProjectName()
                    + "' Status: " + oldStatus + " -> " + project.getStatus()
                    + " (Team: " + (project.getTeam() != null ? project.getTeam().getNom() : "NULL") + ")");
            projectRepository.save(project);
        }
    }

    private Utilisateur getCurrentUserEntity() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof UserDetails) {
                String username = ((UserDetails) principal).getUsername();
                return utilisateurRepository.findByEmail(username).orElse(null);
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    @Transactional
    public List<Projet> getAllProjet() {
        Utilisateur currentUser = getCurrentUserEntity();
        List<Projet> allProjects = projectRepository.findAllWithTeamAndMembers();
        List<Projet> filteredProjects = new ArrayList<>();

        if (currentUser == null) {
            return new ArrayList<>();
        }

        TypeUser role = currentUser.getType();

        // Roles with full access
        if (role == TypeUser.ADMINISTRATEUR || role == TypeUser.RH || role == TypeUser.DIRECTOR
                || role == TypeUser.FINANCIAL || role == TypeUser.MANAGER) {
            filteredProjects = allProjects;
        } else {
            // Restricted access (MANAGER, EMPLOYE, etc.): Only projects where user is in
            // the team
            for (Projet p : allProjects) {
                if (p.getTeam() != null) {
                    boolean isMember = false;

                    // Check if user is in members list
                    if (p.getTeam().getMembres() != null) {
                        isMember = p.getTeam().getMembres().stream()
                                .anyMatch(m -> m.getId().equals(currentUser.getId()));
                    }

                    // Check if user is the Chef (Manager) of the team
                    if (!isMember && p.getTeam().getChef() != null) {
                        if (p.getTeam().getChef().getId().equals(currentUser.getId())) {
                            isMember = true;
                        }
                    }

                    if (isMember) {
                        filteredProjects.add(p);
                    }
                }
            }
        }

        for (Projet project : filteredProjects) {
            sanitizeProjectStatus(project);
            if (project.getTeam() != null) {
                project.getTeam().setProjets(null); // Break recursion for safety
            }
        }
        return filteredProjects;
    }

    @Override
    @Transactional
    public List<Projet> getProjectsByUserId(Long userId) {
        List<Projet> userProjects = new ArrayList<>();
        List<Projet> projects = projectRepository.findAllWithTeamAndMembers(); // Or better query
        for (Projet project : projects) {
            // Robust null checks
            if (project.getTeam() != null && project.getTeam().getMembres() != null) {
                boolean isMember = project.getTeam().getMembres().stream()
                        .filter(m -> m != null) // Ensure member is not null
                        .anyMatch(m -> m.getId() == userId);
                if (isMember) {
                    sanitizeProjectStatus(project);
                    // Safe Break circular reference
                    project.getTeam().setProjets(null);
                    userProjects.add(project);
                }
            }
        }

        return userProjects;
    }

    @Override
    @Transactional
    public List<Projet> getProjectsBySupervisorId(Long supervisorId) {
        List<Projet> supervisorProjects = new ArrayList<>();
        List<Projet> projects = projectRepository.findAll();

        for (Projet project : projects) {
            if (project.getTaches() != null) {
                project.getTaches().forEach(task -> {
                    if (task.getSuperviser() != null && task.getSuperviser().getId().equals(supervisorId)) {
                        if (!supervisorProjects.contains(project)) {
                            sanitizeProjectStatus(project);
                            // Break circular reference safely
                            if (project.getTeam() != null) {
                                project.getTeam().setProjets(null);
                            }
                            supervisorProjects.add(project);
                        }
                    }
                });
            }
        }

        return supervisorProjects;
    }

    @Override
    public List<Projet> getUnassignedProjects() {
        return projectRepository.findByTeamIsNull();
    }

    @Override
    public List<ProjetHistorique> getProjectHistory(Long projectId) {
        return projetHistoriqueRepository.findByProjetIdOrderByDateDesc(projectId);
    }

    private void saveHistory(Projet projet, TypeHistoriqueProjet type, String action, String acteur) {
        ProjetHistorique history = new ProjetHistorique();
        history.setProjet(projet);
        history.setType(type);
        history.setAction(action);
        history.setDate(new Date());
        history.setActeur(acteur);
        projetHistoriqueRepository.save(history);
    }

    private String getCurrentUserName() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof UserDetails) {
                String username = ((UserDetails) principal).getUsername();
                Utilisateur user = utilisateurRepository.findByEmail(username).orElse(null);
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
