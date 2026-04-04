package com.mission.simeg.Services.Impl.Project;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.EquipeHistorique;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.EquipeHistoriqueRepository;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.Projet.EquipeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.mission.simeg.DTO.TaskDetailsDTO;
import com.mission.simeg.Entites.Enum.TypeHistoriqueEquipe;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@lombok.extern.slf4j.Slf4j
public class EquipeServiceImpl implements EquipeService {

    private final EquipeRepository teamRepository;

    private final UtilisateurRepository utilisateurRepository;

    private final ProjetRepository projectRepository;
    private final EquipeHistoriqueRepository equipeHistoriqueRepository;

    private final com.mission.simeg.Repositories.TacheRepository tacheRepository;
    private final com.mission.simeg.Repositories.FileRepository fileRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;

    @Override
    public Equipe addEquipe(Equipe equipe) {
        // Handle Chef (Project Manager)
        if (equipe.getChef() != null) {
            Utilisateur chef = utilisateurRepository.findById(equipe.getChef().getId())
                    .orElseThrow(() -> new RuntimeException("Chef not found"));

            if (!chef.isStatus()) {
                throw new RuntimeException("Cannot create team: Project Manager is inactive");
            }

            equipe.setChef(chef);
            // Notify Chef
            notificationService.createNotification(chef.getId(),
                    "You have been assigned as Project Manager for team: " + equipe.getNom(), "TEAM");
        }

        // Handle Director
        if (equipe.getDirector() == null) {
            Utilisateur globalDirector = utilisateurRepository.findByEmail("diectorprincipal@gmail.com")
                    .orElseThrow(() -> new RuntimeException("Global Director not found"));
            equipe.setDirector(globalDirector);
        } else {
            Utilisateur director = utilisateurRepository.findById(equipe.getDirector().getId())
                    .orElseThrow(() -> new RuntimeException("Director not found"));

            if (!director.isStatus()) {
                throw new RuntimeException("Cannot create team: Director is inactive");
            }

            if (director.getType() != com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR) {
                director.setType(com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR);
                utilisateurRepository.save(director);
            }
            equipe.setDirector(director);
            // Notify Director
            notificationService.createNotification(director.getId(),
                    "You have been assigned as Director for team: " + equipe.getNom(), "TEAM");
        }

        equipe.setCreationDate(java.time.LocalDate.now());
        Equipe savedTeam = teamRepository.save(equipe);
        populateTeamImages(savedTeam);
        saveHistory(savedTeam, TypeHistoriqueEquipe.CREATION, "Team Created", getCurrentUserName());
        return savedTeam;
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void updateEquipe(Long teamId, Equipe team) {
        System.out.println(">>> DEBUG: Updating team " + teamId);
        System.out.println(">>> DEBUG: Incoming team data: " + team);
        System.out.println(">>> DEBUG: Incoming status: " + team.getStatus());

        Equipe updateTeam = teamRepository.findById(teamId).orElseThrow(() -> new RuntimeException("Team not found"));
        updateTeam.setNom(team.getNom());
        updateTeam.setChef(team.getChef());
        updateTeam.setDomaine(team.getDomaine());

        if (team.getDirector() != null) {
            Utilisateur newDirector = utilisateurRepository.findById(team.getDirector().getId())
                    .orElseThrow(() -> new RuntimeException("Director not found"));

            if (!newDirector.isStatus()) {
                throw new RuntimeException("Cannot assign inactive director");
            }

            // If the user is not an Admin, ensure they have Director role (optional based
            // on requirement, but consistent with addEquipe)
            if (newDirector.getType() != com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR &&
                    newDirector.getType() != com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR) {
                // Optionally upgrade them or just allow valid roles.
                // User request: "it could be admin or director role".
                // Let's assume the frontend filters users, but we should safeguard or
                // autoupgrade.
                // In addEquipe we autoupgrade. Let's do it here too for consistency if they
                // pick a Manager.
                newDirector.setType(com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR);
                utilisateurRepository.save(newDirector);
            }

            updateTeam.setDirector(newDirector);
        }

        if (team.getStatus() != null) {
            System.out.println(">>> DEBUG: Updating status to: " + team.getStatus());
            updateTeam.setStatus(team.getStatus());

            // If team becomes inactive, set active projects to suspended/on-hold
            if ("INACTIVE".equalsIgnoreCase(team.getStatus()) || "Desactivated".equalsIgnoreCase(team.getStatus())) {
                System.out.println(">>> DEBUG: Team designated INACTIVE/Desactivated. Fetching associated projects...");

                // Fetch projects explicitly via Repository to avoid any lazy loading/cache
                // issues
                List<Projet> projects = projectRepository.findByTeamId(teamId);

                if (projects != null && !projects.isEmpty()) {
                    System.out.println(">>> DEBUG: Found " + projects.size() + " projects associated with team.");
                    for (Projet p : projects) {
                        System.out.println(">>> DEBUG: Processing project: " + p.getProjectName() + " (Status: "
                                + p.getStatus() + ")");

                        String pStatus = p.getStatus() != null ? p.getStatus().toUpperCase() : "";

                        // If project is not already done/resolved/closed
                        if (!"RESOLVED".equals(pStatus) && !"CLOSED".equals(pStatus)
                                && !"ON_HOLD".equals(pStatus)) {
                            System.out.println(
                                    ">>> DEBUG: Project " + p.getProjectName() + " is active. Setting to ON_HOLD.");
                            p.setStatus("ON_HOLD");
                            projectRepository.save(p);
                            System.out.println(">>> DEBUG: Project saved.");

                            // Notify Director of the project team
                            Utilisateur director = updateTeam.getDirector();
                            String msg = "URGENT: Team " + updateTeam.getNom() + " is now INACTIVE. Project "
                                    + p.getProjectName() + " has been put ON HOLD.";

                            if (director != null) {
                                System.out.println(">>> DEBUG: Notifying Director: " + director.getEmail());
                                notificationService.createNotification(
                                        director.getId(),
                                        msg,
                                        "PROJECT");
                            } else {
                                System.out.println(">>> DEBUG: No Director found for team to notify.");
                            }

                            // Notify Project Manager (Chef)
                            Utilisateur chef = updateTeam.getChef();
                            if (chef != null) {
                                System.out.println(">>> DEBUG: Notifying Project Manager: " + chef.getEmail());
                                notificationService.createNotification(
                                        chef.getId(),
                                        msg,
                                        "PROJECT");
                            }

                            // Notify Administrators
                            System.out.println(">>> DEBUG: Notifying Administrators.");
                            notificationService.notifyAdmins(msg, "PROJECT");

                            // Notify Supervisors of Team Members
                            if (updateTeam.getMembres() != null) {
                                for (Utilisateur member : updateTeam.getMembres()) {
                                    notificationService.notifySupervisor(member, "Team " + updateTeam.getNom()
                                            + " (containing your member " + member.getPrenom() + ") is now INACTIVE.",
                                            "TEAM");
                                }
                            }
                        } else {
                            System.out.println(">>> DEBUG: Project " + p.getProjectName() + " status '" + pStatus
                                    + "' does not require update.");
                        }
                    }
                } else {
                    System.out.println(">>> DEBUG: No projects found for this team via Repository.");
                }
            } else if ("ACTIVE".equalsIgnoreCase(team.getStatus()) || "Activated".equalsIgnoreCase(team.getStatus())) {
                // Reactivation Logic
                List<Projet> projects = projectRepository.findByTeamId(teamId);
                if (projects != null) {
                    for (Projet p : projects) {
                        String pStatus = p.getStatus() != null ? p.getStatus().toUpperCase() : "";
                        if ("ON_HOLD".equals(pStatus) || "INACTIVE".equals(pStatus)) {
                            p.setStatus("ACTIVE");
                            projectRepository.save(p);
                        }
                    }
                }
            }
        } else

        {
            System.out.println(">>> DEBUG: Status is null, preserving existing status: " + updateTeam.getStatus());
        }

        teamRepository.save(updateTeam); // Save the updated team

        saveHistory(updateTeam, TypeHistoriqueEquipe.MODIFICATION, "Team Updated", getCurrentUserName());
    }

    @Override
    public void deleteEquipe(Long id) {
        Equipe team = teamRepository.findById(id).orElseThrow(() -> new RuntimeException("Team not found"));
        if (team.isNonRemovable()) {
            throw new RuntimeException(
                    "This team is critical for system operation (Global Support) and cannot be deleted.");
        }
        // Since Equipe is inverse side, we must update projects to nullify team
        if (team.getProjets() != null) {
            team.getProjets().forEach((el) -> {
                el.setTeam(null);
                projectRepository.save(el);
            });
        }
        // Soft delete
        team.setDeleted(true);
        teamRepository.save(team);
        saveHistory(team, TypeHistoriqueEquipe.MODIFICATION, "Team Deleted (Soft)", getCurrentUserName());
    }

    @Override
    public Equipe getEquipe(Long id) {
        Equipe team = teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + id));
        populateTeamImages(team);
        return team;
    }

    @Override
    public List<Equipe> getAllEquipe() {
        // Filter out deleted teams
        List<Equipe> teams = teamRepository.findAll().stream()
                .filter(t -> !t.isDeleted())
                .collect(Collectors.toList());
        for (Equipe team : teams) {
            // Check if projects list is populated correctly (lazy loading might affect
            // serialisation if not handled)
            // But with EAGER fetch it should be fine.
            // Breaking circular reference for JSON response is usually handled by Jackson
            // annotations
            // or DTO mapping. The previous code manually set team.projets elements' team to
            // null?
            // "el.setTeam(null)" in list iteration modifies the in-memory object, harmless
            // for DB if not saved
            // but necessary for JSON recursion prevention if @JsonIgnoreProperties isn't
            // enough.
            if (team.getProjets() != null) {
                team.getProjets().forEach((el) -> {
                    el.setTeam(null);
                });
            }
            populateTeamImages(team);
        }
        return teams;
    }

    @Override
    public List<Equipe> getDeletedEquipes() {
        return teamRepository.findAll().stream()
                .filter(Equipe::isDeleted)
                .collect(Collectors.toList());
    }

    @Override
    public List<Equipe> getTeamsByUserId(Long userId) {
        List<Equipe> matchingTeams = new ArrayList<>();
        List<Equipe> teams = teamRepository.findAll();
        for (Equipe team : teams) {
            // Replaced contains() with stream checking IDs to fix bug
            if (team.getMembres().stream().anyMatch(u -> u.getId().equals(userId))) {
                if (team.getProjets() != null) {
                    team.getProjets().forEach((el) -> {
                        el.setTeam(null);
                    });
                }
                matchingTeams.add(team);
            }
        }
        return matchingTeams;
    }

    private void populateTeamImages(Equipe team) {
        if (team == null)
            return;
        populateProfileImage(team.getChef());
        populateProfileImage(team.getDirector());
        if (team.getMembres() != null) {
            team.getMembres().forEach(this::populateProfileImage);
        }
    }

    private void populateProfileImage(Utilisateur user) {
        if (user != null && (user.getProfileImage() == null || user.getProfileImage().isEmpty())) {
            boolean hasFile = fileRepository.findByUserIdAndCategory(user.getId(), "PROFILE").isPresent();
            if (hasFile) {
                String downloadUrl = "http://localhost:8082/api/utilisateur/downloadFile/" + user.getId();
                user.setProfileImage(downloadUrl);
            }
        }
    }

    @Override
    public List<Utilisateur> getMembres(Long teamId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + teamId));
        List<Utilisateur> members = team.getMembres();
        if (members != null) {
            members.forEach(this::populateProfileImage);
        }
        return members != null ? members : new ArrayList<>();
    }

    @Override
    public Utilisateur getManager(Long Id) {
        Equipe team = teamRepository.findById(Id)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + Id));
        if (team.getChef() == null) {
            throw new RuntimeException("No Manager (Chef) assigned to this team");
        }
        Utilisateur manager = utilisateurRepository.findById(team.getChef().getId())
                .orElseThrow(() -> new RuntimeException("Chef not found"));
        populateProfileImage(manager);
        return manager;
    }

    @Override
    public List<Projet> getProjets(Long teamId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + teamId));
        return team.getProjets() != null ? team.getProjets() : new ArrayList<>();
    }

    @Override
    public List<Utilisateur> getAllUsers() {
        return utilisateurRepository.findAll();
    }

    @Override
    public List<Projet> getAllProjects() {
        return projectRepository.findByTeamIsNull();
    }

    @Override
    public void AddUser(Long teamId, Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        if (!user.isStatus()) {
            throw new RuntimeException("Cannot add inactive user to team: " + user.getPrenom() + " " + user.getNom());
        }

        // Check if user is already in a team
        // Check removed to allow multiple team memberships

        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + teamId));

        team.addMembre(user);
        System.out.println("this is the user" + user);
        teamRepository.save(team);
        saveHistory(team, TypeHistoriqueEquipe.ADDUSER,
                "User Added: " + user.getEmail(), getCurrentUserName());

        // Notify User
        if (notificationService.getSettings(user.getId()).isTeamNotificationsEnabled()) {
            notificationService.createNotification(user.getId(), "You have been added to the team: " + team.getNom(),
                    "TEAM");
        } else {
            System.out.println(
                    "DEBUG: Notification suppressed for user " + user.getId() + " (Team added) due to preferences.");
        }

        // Notify Project Manager (Chef)
        if (team.getChef() != null) {
            notificationService.createNotification(team.getChef().getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been added to your team '" + team.getNom()
                            + "'",
                    "TEAM");
        }

        // Notify Director
        if (team.getDirector() != null) {
            notificationService.createNotification(team.getDirector().getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been added to your team '" + team.getNom()
                            + "'",
                    "TEAM");
        }

        // Notify RH
        List<Utilisateur> rhUsers = utilisateurRepository.findByType(com.mission.simeg.Entites.Enum.TypeUser.RH);
        for (Utilisateur rh : rhUsers) {
            notificationService.createNotification(rh.getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been added to team '" + team.getNom()
                            + "'",
                    "TEAM");
        }
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long teamId, Long userId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + teamId));
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        team.removeMembre(user);
        teamRepository.save(team);
        saveHistory(team, TypeHistoriqueEquipe.DELETEUSER,
                "User Removed: " + user.getEmail(), getCurrentUserName());

        // Notify Project Manager (Chef)
        if (team.getChef() != null) {
            notificationService.createNotification(team.getChef().getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been removed from your team '"
                            + team.getNom() + "'",
                    "TEAM");
        }

        // Notify Director
        if (team.getDirector() != null) {
            notificationService.createNotification(team.getDirector().getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been removed from your team '"
                            + team.getNom() + "'",
                    "TEAM");
        }

        // Notify RH
        List<Utilisateur> rhUsers = utilisateurRepository.findByType(com.mission.simeg.Entites.Enum.TypeUser.RH);
        for (Utilisateur rh : rhUsers) {
            notificationService.createNotification(rh.getId(),
                    "User " + user.getPrenom() + " " + user.getNom() + " has been removed from team '" + team.getNom()
                            + "'",
                    "TEAM");
        }
    }

    @Override
    public void AddProject(Long teamId, Long projectId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with ID: " + teamId));
        Projet project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with ID: " + projectId));

        project.setTeam(team); // Update owner side

        // Logic for Project Status based on Team Status
        if ("INACTIVE".equalsIgnoreCase(team.getStatus()) || "Desactivated".equalsIgnoreCase(team.getStatus())) {
            project.setStatus("ON_HOLD");
        } else {
            project.setStatus("ACTIVE");
        }

        projectRepository.save(project);

        // No need to team.addProject() if fetching is done from DB next time, but for
        // current instance consistency:
        // team.addProject(project);
        // teamRepository.save(team); // inverse side save not needed for relation, but
        // maybe for history?

        saveHistory(team, TypeHistoriqueEquipe.ADDRPROJECT,
                "Project Added: " + project.getProjectName(), getCurrentUserName());

        // Notify Admins
        notificationService.notifyAdmins(
                "Project '" + project.getProjectName() + "' added to team '" + team.getNom() + "'", "PROJECT");

        // Notify Project Manager (Chef)
        if (team.getChef() != null) {
            notificationService.createNotification(team.getChef().getId(),
                    "Project '" + project.getProjectName() + "' has been added to your team", "PROJECT");
        }

        // Notify Director
        if (team.getDirector() != null) {
            notificationService.createNotification(team.getDirector().getId(),
                    "Project '" + project.getProjectName() + "' has been added to team '" + team.getNom() + "'",
                    "PROJECT");
        }

        // Notify Team Members & Supervisors
        if (team.getMembres() != null) {
            for (Utilisateur member : team.getMembres()) {
                notificationService.createNotification(member.getId(),
                        "Project '" + project.getProjectName() + "' added to your team", "PROJECT");
                notificationService.notifySupervisor(member,
                        "Project '" + project.getProjectName() + "' added to team of your member " + member.getPrenom(),
                        "PROJECT");
            }
        }
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void deleteProject(Long teamId, Long projectId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        Projet project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        // === VALIDATION 1: Check if project has incomplete tasks ===
        if (project.getTaches() != null && !project.getTaches().isEmpty()) {
            long incompleteTasks = project.getTaches().stream()
                    .filter(t -> t.getStatus() != null)
                    .filter(t -> !"RESOLVED".equalsIgnoreCase(t.getStatus().toString()))
                    .count();

            if (incompleteTasks > 0) {
                throw new RuntimeException(
                        "Cannot remove project from team: There are " + incompleteTasks
                                + " incomplete task(s) remaining. Please complete or reassign all tasks before removing the project.");
            }
        }

        // === VALIDATION 2: Check if project is completed ===
        // A project is completed when: due date < today AND all tasks are done
        java.time.LocalDate projectEndDate = project.getEndDate();
        java.time.LocalDate today = java.time.LocalDate.now();

        boolean isOverdue = projectEndDate != null && projectEndDate.isBefore(today);
        boolean allTasksCompleted = true;

        if (project.getTaches() != null && !project.getTaches().isEmpty()) {
            allTasksCompleted = project.getTaches().stream()
                    .filter(t -> t.getStatus() != null)
                    .allMatch(t -> "RESOLVED".equalsIgnoreCase(t.getStatus().toString()));
        }

        // If project is completed (overdue + all tasks done), prevent removal
        if (isOverdue && allTasksCompleted) {
            throw new RuntimeException(
                    "Cannot remove project from team: The project is completed (due date has passed and all tasks are done). Completed projects should remain with their teams for historical records.");
        }

        // If all validations pass, proceed with removal
        project.setTeam(null); // Update owner side

        // If unassigned, set status to OPEN (unless it was already completed/closed)
        String pStatus = project.getStatus() != null ? project.getStatus() : "";
        if (!"CLOSED".equalsIgnoreCase(pStatus)) {
            project.setStatus("OPEN");
        }

        projectRepository.save(project);

        saveHistory(team, TypeHistoriqueEquipe.DELETEPROJECT,
                "Project Removed: " + project.getProjectName(),
                getCurrentUserName());

        // Notify Project Manager (Chef)
        if (team.getChef() != null) {
            notificationService.createNotification(team.getChef().getId(),
                    "Project '" + project.getProjectName() + "' has been removed from your team '"
                            + team.getNom() + "'",
                    "PROJECT");
        }

        // Notify Director
        if (team.getDirector() != null) {
            notificationService.createNotification(team.getDirector().getId(),
                    "Project '" + project.getProjectName() + "' has been removed from team '" + team.getNom() + "'",
                    "PROJECT");
        }
    }

    @Override
    public void addEquipeHistorique(Long teamId, EquipeHistorique equipeHestorique) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        equipeHestorique.setEquipe(team);
        equipeHistoriqueRepository.save(equipeHestorique);
    }

    @Override
    public List<EquipeHistorique> getAllTeamHistory(Long teamId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        return equipeHistoriqueRepository.findByEquipe(team);
    }

    @Override
    public List<TaskDetailsDTO> getTeamTasksDetails(Long teamId) {
        Equipe team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        List<TaskDetailsDTO> taskDetails = new ArrayList<>();

        team.getProjets().forEach(project -> {
            project.getTaches().forEach(task -> {
                List<String> memberNames = task.getMembres().stream()
                        .map(u -> u.getPrenom() + " " + u.getNom())
                        .collect(Collectors.toList());

                taskDetails.add(TaskDetailsDTO.builder()
                        .taskName(task.getNom())
                        .dossierName(project.getProjectName()) // Simplified dossier name
                        .projectName(project.getProjectName())
                        .status(task.getStatus().toString())
                        .memberNames(memberNames)
                        .build());
            });
        });
        return taskDetails;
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

    private void saveHistory(Equipe team, TypeHistoriqueEquipe type, String action, String acteur) {
        EquipeHistorique history = new EquipeHistorique();
        history.setEquipe(team);
        history.setType(type);
        history.setAction(action);
        history.setDate(new Date());
        history.setActeur(acteur);
        equipeHistoriqueRepository.save(history);
    }

    @Override
    public List<Utilisateur> getEligibleDirectors() {
        return utilisateurRepository.findAll().stream()
                .filter(u -> u.getType() == com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR ||
                        u.getType() == com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR)
                .collect(Collectors.toList());
    }

    @Override
    public List<Utilisateur> getAvailableManagers() {
        // Get all MANAGER and DIRECTOR users (allow multiple team memberships)
        return utilisateurRepository.findAll().stream()
                .filter(u -> (u.getType() == com.mission.simeg.Entites.Enum.TypeUser.MANAGER ||
                        u.getType() == com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR))
                .collect(Collectors.toList());
    }

    @Override
    public List<com.mission.simeg.Entites.Tache> getTasksByRole(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<com.mission.simeg.Entites.Tache> tasks = new ArrayList<>();

        System.out.println("=== GET TASKS BY ROLE DEBUG ===");
        System.out.println("User ID: " + userId);
        System.out.println("User: " + user.getPrenom() + " " + user.getNom());
        System.out.println("User Type: " + user.getType());

        if (user.getType() == com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR ||
                user.getEmail().equals("diectorprincipal@gmail.com")) {
            System.out.println("User is ADMIN - returning all tasks");
            return tacheRepository.findAll();
        }

        if (user.getType() == com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR) {
            List<Equipe> teams = teamRepository.findAll().stream()
                    .filter(t -> t.getDirector() != null && t.getDirector().getId() == userId)
                    .collect(Collectors.toList());
            System.out.println("User is DIRECTOR - found " + teams.size() + " teams");

            for (Equipe team : teams) {
                team.getProjets().forEach(p -> tasks.addAll(p.getTaches()));
            }
        }

        if (user.getType() == com.mission.simeg.Entites.Enum.TypeUser.MANAGER) {
            List<Equipe> teams = teamRepository.findAll().stream()
                    .filter(t -> t.getChef() != null && t.getChef().getId() == userId)
                    .collect(Collectors.toList());
            System.out.println("User is MANAGER - found " + teams.size() + " teams");
            for (Equipe team : teams) {
                team.getProjets().forEach(p -> tasks.addAll(p.getTaches()));
            }
        }

        // Everyone sees tasks assigned to them personally.
        // We exclude tasks where they are only participants or creators but not
        // assignees,
        // as those have dedicated views (Task Requests) or are project-level.
        List<com.mission.simeg.Entites.Tache> personalTasks = tacheRepository.findTacheByMembresId(userId);

        log.debug("Personal tasks assigned to user: {}", personalTasks.size());

        tasks.addAll(personalTasks);

        log.debug("Total tasks returned: {}", tasks.size());
        log.debug("==============================");

        return tasks.stream().distinct().collect(Collectors.toList());
    }
}
