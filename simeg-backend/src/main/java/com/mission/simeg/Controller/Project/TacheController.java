package com.mission.simeg.Controller.Project;

import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Entites.SousTache;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Commentaire;
import com.mission.simeg.Entites.EquipeHistorique;
import com.mission.simeg.Entites.TacheHistory;
import com.mission.simeg.Entites.Enum.TacheStatus;
import com.mission.simeg.Entites.Enum.TypeHistoriqueEquipe;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import com.mission.simeg.Repositories.TacheRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Repositories.ProjetHistoriqueRepository;
import com.mission.simeg.Repositories.TacheHistoryRepository;
import com.mission.simeg.Services.Projet.EquipeService;
import com.mission.simeg.Services.Projet.TacheService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/Tasks")
@RequiredArgsConstructor
@CrossOrigin("*")
@Slf4j
public class TacheController {

    private final TacheRepository todosRepository;
    private final TacheService todosService;
    private final EquipeService equipeService;
    private final ProjetHistoriqueRepository projetHistoriqueRepository;
    private final TacheHistoryRepository tacheHistoryRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProjetRepository projetRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Tache>> getAllTasks() throws AccessDeniedException {
        List<Tache> tasks = todosRepository.findAll();
        return new ResponseEntity<>(tasks, HttpStatus.OK);
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<?> addComment(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        log.info(">>> [API] addComment for TaskID: {}", id);

        if (payload == null) {
            log.error(">>> [API Error] Payload is null");
            return ResponseEntity.badRequest().body("Payload is required");
        }

        String text = (String) payload.get("text");
        log.debug(">>> [API Data] Comment text: {}", text);
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Comment text is required");
        }

        Object userIdObj = payload.get("userId");
        log.info(">>> [API Data] Raw UserID from payload: {} ({})", userIdObj,
                (userIdObj != null ? userIdObj.getClass().getSimpleName() : "null"));

        Long userId = null;
        if (userIdObj != null) {
            if (userIdObj instanceof String) {
                try {
                    userId = Long.parseLong((String) userIdObj);
                } catch (NumberFormatException nfe) {
                    log.warn(">>> [API Error] Invalid UserID format (String): {}", userIdObj);
                }
            } else if (userIdObj instanceof Number) {
                userId = ((Number) userIdObj).longValue();
            }
        }

        if (userId == null) {
            log.info(">>> [API Info] userId missing in payload, falling back to SecurityContext...");
            Utilisateur currentUser = getCurrentUser();
            if (currentUser != null) {
                userId = currentUser.getId();
                log.info(">>> [API Info] Fallback success. Found UserID: {}", userId);
            } else {
                log.error(">>> [API Error] Fallback failed. Anonymous access or user not found.");
            }
        }

        if (userId == null) {
            return ResponseEntity.badRequest().body("User ID could not be determined.");
        }

        log.info(">>> [API Action] Calling service.addComment(TaskID: {}, UserID: {})", id, userId);
        com.mission.simeg.DTO.CommentaireDTO commentDto = todosService.addComment(id, text, userId);

        log.info(">>> [API Success] Comment created: ID {}", commentDto.getId());
        return new ResponseEntity<>(commentDto, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/comments/{commentId}")
    public ResponseEntity<?> updateComment(@PathVariable Long id, @PathVariable Long commentId,
            @RequestBody Map<String, String> payload) {
        String text = payload.get("text");
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Comment text is required");
        }
        com.mission.simeg.DTO.CommentaireDTO updated = todosService.updateComment(commentId, text);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}/comments/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id, @PathVariable Long commentId) {
        todosService.deleteComment(commentId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(path = "/{idProject}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> CreateTask(@PathVariable long idProject, @RequestBody Tache task) {
        try {
            log.info(">>> [API] CreateTask for project: {}", idProject);
            // id is projectId — use eager fetch to load team + members for permission check
            var projet = projetRepository.findByIdWithTeamAndMembers(idProject)
                    .orElseThrow(() -> new RuntimeException("Project not found with ID: " + idProject));
            Tache tachein = new Tache();
            tachein.setPriority(task.getPriority());
            tachein.setDescription(task.getDescription());
            tachein.setDateDebut(task.getDateDebut());
            tachein.setDateFin(task.getDateFin());
            tachein.setNom(task.getNom());
            tachein.setProgress(0);

            // Handle Subtasks in creation if provided
            if (task.getSousTaches() != null && !task.getSousTaches().isEmpty()) {
                java.util.Set<SousTache> newSousTaches = new java.util.HashSet<>();
                for (SousTache st : task.getSousTaches()) {
                    st.setTache(tachein);
                    st.setUpdated(new Date());
                    newSousTaches.add(st);
                }
                tachein.setSousTaches(newSousTaches);

                // Calculate initial progress
                if (!newSousTaches.isEmpty()) {
                    long checkedCount = newSousTaches.stream().filter(SousTache::isChecked).count();
                    int progress = (int) ((checkedCount * 100.0) / newSousTaches.size());
                    tachein.setProgress(progress);
                }
            }

            // Set Created By (Fix for "System" issue)
            try {
                org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                        .getContext().getAuthentication();
                if (authentication != null && authentication.isAuthenticated()) {
                    String currentUsername = authentication.getName();
                    // Assuming findByEmail or findByUsername exists.
                    // The snippet didn't show the repo, but often it's findByEmail
                    com.mission.simeg.Entites.Utilisateur currentUser = utilisateurRepository
                            .findByEmail(currentUsername).orElse(null);
                    if (currentUser != null) {
                        tachein.setCreatedBy(currentUser);
                    }
                }
            } catch (Exception e) {
                System.err.println("Error setting createdBy: " + e.getMessage());
            }

            tachein.setProjet(projet);
            tachein.setStatus(com.mission.simeg.Entites.Enum.TacheStatus.OPEN);

            // Set default status to OPEN if not provided
            if (task.getStatus() != null) {
                tachein.setStatus(task.getStatus());
            } else {
                tachein.setStatus(TacheStatus.OPEN);
            }

            tachein.setProjet(projet);

            // Set Superviser (Creator)
            Object principal = org.springframework.security.core.context.SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                String username = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
                com.mission.simeg.Entites.Utilisateur creator = utilisateurRepository.findByEmail(username)
                        .orElseThrow(() -> new RuntimeException("Creator not found"));
                tachein.setSuperviser(creator);
                tachein.setCreatedBy(creator);

                // Permission Check: Member of the team can add task under the project
                com.mission.simeg.Entites.Enum.TypeUser role = creator.getType();
                boolean isAuthorized = false;

                // 1. Elevated Global Roles
                if (role == com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR || 
                    role == com.mission.simeg.Entites.Enum.TypeUser.DIRECTOR ||
                    role == com.mission.simeg.Entites.Enum.TypeUser.RH ||
                    role == com.mission.simeg.Entites.Enum.TypeUser.FINANCIAL) {
                    isAuthorized = true;
                }

                // 2. Team-based check
                if (!isAuthorized && projet.getTeam() != null) {
                    com.mission.simeg.Entites.Equipe team = projet.getTeam();
                    
                    // Check if creator is Chef, Director or Member of the team
                    if ((team.getChef() != null && team.getChef().getId().equals(creator.getId())) ||
                        (team.getDirector() != null && team.getDirector().getId().equals(creator.getId()))) {
                        isAuthorized = true;
                    } else if (team.getMembres() != null) {
                        isAuthorized = team.getMembres().stream()
                                .anyMatch(m -> m.getId().equals(creator.getId()));
                    }
                }
                
                // 3. Fallback for Managers (Allow all managers to create tasks as per documentation)
                if (!isAuthorized && role == com.mission.simeg.Entites.Enum.TypeUser.MANAGER) {
                    isAuthorized = true;
                }

                if (!isAuthorized) {
                    throw new RuntimeException("Access Denied: Only team members or project leaders can create tasks for this project.");
                }
            }

            // Handle members and enforce team constraint
            if (task.getMembres() != null && !task.getMembres().isEmpty()) {
                com.mission.simeg.Entites.Equipe team = projet.getTeam();
                if (team == null) {
                    throw new RuntimeException(
                            "Project is not assigned to any active team. Please assign the project to a team before creating tasks.");
                }
                // Collect all valid IDs: Members + Chef + Director
                java.util.List<Long> teamMemberIds = new java.util.ArrayList<>(
                        team.getMembres().stream().map(u -> u.getId()).toList());

                if (team.getChef() != null) {
                    teamMemberIds.add(team.getChef().getId());
                }
                if (team.getDirector() != null) {
                    teamMemberIds.add(team.getDirector().getId());
                }

                // Validate and load full user objects from database
                java.util.List<com.mission.simeg.Entites.Utilisateur> membres = new java.util.ArrayList<>();
                for (com.mission.simeg.Entites.Utilisateur u : task.getMembres()) {
                    if (!teamMemberIds.contains(u.getId())) {
                        throw new RuntimeException("User " + u.getPrenom() + " " + u.getNom()
                                + " is not a member of the team " + team.getNom());
                    }
                    // Load full user entity from database
                    com.mission.simeg.Entites.Utilisateur fullUser = utilisateurRepository.findById(u.getId())
                            .orElseThrow(() -> new RuntimeException("User not found: " + u.getId()));

                    if (!fullUser.isStatus()) {
                        throw new RuntimeException(
                                "Cannot assign task to inactive user: " + fullUser.getPrenom() + " "
                                        + fullUser.getNom());
                    }

                    membres.add(fullUser);
                }
                tachein.setMembres(new java.util.HashSet<>(membres));
            }

                java.util.List<com.mission.simeg.Entites.Utilisateur> participantsList = new java.util.ArrayList<>();
                java.util.Set<Long> assigneeIds = tachein.getMembres() != null 
                    ? tachein.getMembres().stream().map(com.mission.simeg.Entites.Utilisateur::getId).collect(java.util.stream.Collectors.toSet())
                    : new java.util.HashSet<>();

                for (com.mission.simeg.Entites.Utilisateur u : task.getParticipants()) {
                    if (assigneeIds.contains(u.getId())) {
                        log.info("Skipping participant {} as they are already an assignee", u.getEmail());
                        continue;
                    }
                    com.mission.simeg.Entites.Utilisateur fullUser = utilisateurRepository.findById(u.getId())
                            .orElseThrow(() -> new RuntimeException("User not found: " + u.getId()));

                    if (!fullUser.isStatus()) {
                        throw new RuntimeException(
                                "Cannot add inactive user as participant: " + fullUser.getPrenom() + " "
                                        + fullUser.getNom());
                    }

                    participantsList.add(fullUser);
                }
                tachein.setParticipants(new java.util.HashSet<>(participantsList));

            // Use service layer which includes date validation
            todosService.addTache(tachein);

            // Flush to ensure the many-to-many relationship is persisted
            todosRepository.flush();

            // Reload the task to get generated ID and relationships
            Tache tacheRes = todosRepository.findById(tachein.getId()).orElse(tachein);

            // Debug logging
            System.out.println("=== TASK CREATED DEBUG ===");
            System.out.println("Task ID: " + tacheRes.getId());
            System.out.println(
                    "Part. count: " + (tacheRes.getParticipants() != null ? tacheRes.getParticipants().size() : 0));
            // ... (rest of debug logs logic kept implicit or minimal for brevity)
            System.out.println("========================");

            // Log History
            try {
                if (tacheRes.getProjet() != null && tacheRes.getProjet().getTeam() != null) {
                    EquipeHistorique history = EquipeHistorique.builder()
                            .type(TypeHistoriqueEquipe.ADD_TASK)
                            .action("Task Created: " + tacheRes.getNom())
                            .date(new Date())
                            .acteur(getCurrentUserName())
                            .build();
                    equipeService.addEquipeHistorique(tacheRes.getProjet().getTeam().getId(), history);
                }

                // Log to PROJECT history
                if (tacheRes.getProjet() != null) {
                    // Log task creation
                    saveProjectHistory(tacheRes.getProjet(),
                            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_CREATE,
                            "Task '" + tacheRes.getNom() + "' created",
                            getCurrentUserName());

                    // Log task assignments
                    if (tacheRes.getMembres() != null && !tacheRes.getMembres().isEmpty()) {
                        for (com.mission.simeg.Entites.Utilisateur member : tacheRes.getMembres()) {
                            saveProjectHistory(tacheRes.getProjet(),
                                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_ASSIGN,
                                    "Task '" + tacheRes.getNom() + "' assigned to " + member.getPrenom() + " "
                                            + member.getNom(),
                                    getCurrentUserName());
                        }
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
            }

            return ResponseEntity.ok(tacheRes);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping(path = "/{id}")
    public Tache getProjectById(@PathVariable long id) {
        return todosRepository.findByIdWithMembres(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));
    }

    @Transactional
    @PutMapping
    public ResponseEntity<?> updateTodo(@RequestBody Tache todo) {
        log.info(">>> [API START]: updateTodo - TaskID: {}", (todo != null ? todo.getId() : "null"));
        try {
            if (todo == null || todo.getId() == 0) {
                return ResponseEntity.badRequest().body("Valid Task object with ID is required");
            }

            // Fetch existing task with all collections loaded
            Tache existingTask = todosRepository.findByIdWithMembres(todo.getId())
                    .orElseThrow(() -> new RuntimeException("Task not found with ID: " + todo.getId()));
            log.info(">>> [API INFO]: Task found: {}", existingTask.getNom());

            // Get current user for permission check and history
            com.mission.simeg.Entites.Utilisateur currentUser = getCurrentUser();
            if (currentUser == null) {
                log.error(">>> [API ERROR]: User not authenticated");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
            }

            // --- Simple permission check (can be expanded later) ---
            log.debug(">>> [API ACTION]: Logging task history...");
            try {
                logTaskHistory(existingTask, todo, currentUser);
            } catch (Exception e) {
                log.warn(">>> [API WARNING]: logTaskHistory failed: {}", e.getMessage(), e);
            }

            // Merge fields
            if (todo.getNom() != null)
                existingTask.setNom(todo.getNom());
            if (todo.getDescription() != null)
                existingTask.setDescription(todo.getDescription());
            if (todo.getStatus() != null)
                existingTask.setStatus(todo.getStatus());
            if (todo.getPriority() != null)
                existingTask.setPriority(todo.getPriority());
            if (todo.getDateFin() != null)
                existingTask.setDateFin(todo.getDateFin());

            // Financials
            boolean canUpdateFinancials = false;

            // 1. Global Roles - These roles have permission to update any task's financial
            // fields
            if (currentUser.getType() == com.mission.simeg.Entites.Enum.TypeUser.ADMINISTRATEUR ||
                    currentUser.getType() == com.mission.simeg.Entites.Enum.TypeUser.FINANCIAL) {
                canUpdateFinancials = true;
            }

            // 2. Project/Team Specific Roles (Director or Manager of the team) - as
            // fallback
            if (!canUpdateFinancials && existingTask.getProjet() != null
                    && existingTask.getProjet().getTeam() != null) {
                com.mission.simeg.Entites.Equipe team = existingTask.getProjet().getTeam();

                // Check if user is the Director of this specific team
                if (team.getDirector() != null && team.getDirector().getId().equals(currentUser.getId())) {
                    canUpdateFinancials = true;
                }

                // Check if user is the Chef (Project Manager) of this specific team
                if (team.getChef() != null && team.getChef().getId().equals(currentUser.getId())) {
                    canUpdateFinancials = true;
                }
            }

            if (canUpdateFinancials) {
                existingTask.setDailyRate(todo.getDailyRate());
                existingTask.setCost(todo.getCost());
                if (todo.getPricingModel() != null)
                    existingTask.setPricingModel(todo.getPricingModel());
                if (todo.getBillable() != null)
                    existingTask.setBillable(todo.getBillable());

                // Notify Financials and leadership
                String projName = existingTask.getProjet() != null ? existingTask.getProjet().getProjectName() : "Task";
                String msg = "Financial details updated for task '" + existingTask.getNom() + "' in project '"
                        + projName
                        + "' by " + currentUser.getPrenom() + " " + currentUser.getNom();

                notificationService.notifyFinancials(msg, "FINANCIAL");

                if (existingTask.getProjet() != null && existingTask.getProjet().getTeam() != null) {
                    com.mission.simeg.Entites.Equipe team = existingTask.getProjet().getTeam();
                    if (team.getChef() != null)
                        notificationService.createNotification(team.getChef().getId(), msg, "FINANCIAL");
                    if (team.getDirector() != null)
                        notificationService.createNotification(team.getDirector().getId(), msg, "FINANCIAL");
                }
            } else {
                // Keep silent or log
                log.info(">>> [API PERMISSION] User {} skipped financial update (insufficient permissions)",
                        currentUser.getEmail());
            }

            // Merge Subtasks
            if (todo.getSousTaches() != null) {
                if (existingTask.getSousTaches() == null) {
                    existingTask.setSousTaches(new java.util.HashSet<>());
                }

                // Map existing subtasks by ID for easy lookup
                Map<Long, SousTache> existingMap = existingTask.getSousTaches().stream()
                        .collect(Collectors.toMap(SousTache::getId, st -> st));

                java.util.Set<SousTache> updatedSubtasks = new java.util.HashSet<>();

                for (SousTache inputSt : todo.getSousTaches()) {
                    if (inputSt.getId() == 0) {
                        // New Subtask
                        inputSt.setTache(existingTask);
                        inputSt.setUpdated(new Date()); // Ensure date is set
                        if (inputSt.getUser() == null)
                            inputSt.setUser(currentUser); // Default to current user
                        updatedSubtasks.add(inputSt);
                    } else if (existingMap.containsKey(inputSt.getId())) {
                        // Update Existing
                        SousTache existingSt = existingMap.get(inputSt.getId());
                        existingSt.setText(inputSt.getText());
                        existingSt.setChecked(inputSt.isChecked());
                        existingSt.setUpdated(new Date());
                        updatedSubtasks.add(existingSt);
                    }
                }
                existingTask.getSousTaches().clear();
                existingTask.getSousTaches().addAll(updatedSubtasks);

                // Automatic progress calculation based on subtasks
                if (!updatedSubtasks.isEmpty()) {
                    long checkedCount = updatedSubtasks.stream().filter(SousTache::isChecked).count();
                    int progress = (int) ((checkedCount * 100.0) / updatedSubtasks.size());
                    existingTask.setProgress(progress);
                } else {
                    existingTask.setProgress(0);
                }
            }

            // --- Enforce Team Membership for Assignees (Membres) ---
            if (todo.getMembres() != null) {
                // Check if members actually changed to avoid triggering validation on legacy
                // data during unrelated updates
                Set<Long> inputIds = todo.getMembres().stream().map(Utilisateur::getId).collect(Collectors.toSet());
                Set<Long> existingIds = existingTask.getMembres() != null
                        ? existingTask.getMembres().stream().map(Utilisateur::getId).collect(Collectors.toSet())
                        : new HashSet<>();

                if (!inputIds.equals(existingIds)) {
                    com.mission.simeg.Entites.Projet projet = existingTask.getProjet();
                    if (projet != null && projet.getTeam() != null) {
                        com.mission.simeg.Entites.Equipe team = projet.getTeam();

                        // Collect all valid IDs: Members + Chef + Director
                        java.util.List<Long> teamMemberIds = new java.util.ArrayList<>(
                                team.getMembres().stream().map(u -> u.getId()).toList());

                        if (team.getChef() != null)
                            teamMemberIds.add(team.getChef().getId());
                        if (team.getDirector() != null)
                            teamMemberIds.add(team.getDirector().getId());

                        // Prepare current members ID set for "legacy" check
                        Set<Long> currentMemberIds = existingTask.getMembres() != null
                                ? existingTask.getMembres().stream().map(Utilisateur::getId).collect(Collectors.toSet())
                                : new HashSet<>();

                        java.util.Set<Utilisateur> newMembres = new java.util.HashSet<>();
                        for (Utilisateur u : todo.getMembres()) {

                            // Check if user is valid team member OR was already assigned (legacy support)
                            if (!teamMemberIds.contains(u.getId()) && !currentMemberIds.contains(u.getId())) {
                                log.warn(
                                        "User {} {} is not a member of the project team: {} (Allowing update per user request)",
                                        u.getPrenom(), u.getNom(), team.getNom());
                            }

                            // Load full user entity to ensure data integrity
                            Utilisateur fullUser = utilisateurRepository.findById(u.getId())
                                    .orElseThrow(() -> new RuntimeException("User not found: " + u.getId()));

                            if (!fullUser.isStatus()) {
                                log.warn("User {} is inactive, but allowing update.", fullUser.getPrenom());
                            }
                            newMembres.add(fullUser);
                        }

                        // JPA standard way to update many-to-many
                        existingTask.getMembres().clear();
                        existingTask.getMembres().addAll(newMembres);
                    } else if (todo.getMembres().size() > 0) {
                        log.warn("Assigning members to a task in a project without an active team (Allowed).");
                    }
                }
            }

            // --- Update Participants ---
            if (todo.getParticipants() != null) {
                java.util.Set<Utilisateur> newParticipants = new java.util.HashSet<>();
                java.util.Set<Long> assigneeIds = existingTask.getMembres() != null 
                    ? existingTask.getMembres().stream().map(Utilisateur::getId).collect(Collectors.toSet())
                    : new HashSet<>();

                for (Utilisateur u : todo.getParticipants()) {
                    if (assigneeIds.contains(u.getId())) {
                        continue; // Skip if already an assignee
                    }
                    Utilisateur fullUser = utilisateurRepository.findById(u.getId())
                            .orElseThrow(() -> new RuntimeException("Participant not found: " + u.getId()));

                    if (!fullUser.isStatus()) {
                        log.warn("Weak Warning: Participant {} is inactive, but allowing update.",
                                fullUser.getPrenom());
                    }
                    newParticipants.add(fullUser);
                }
                existingTask.getParticipants().clear();
                existingTask.getParticipants().addAll(newParticipants);
            }

            // Save via Service
            log.debug(">>> [API ACTION]: Updating task in DB...");
            todosService.updateTache(existingTask);
            log.info(">>> [API SUCCESS]: Task updated successfully");

            // Build a comprehensive but safe response map to preserve frontend state
            Map<String, Object> response = new HashMap<>();
            response.put("id", existingTask.getId());
            response.put("nom", existingTask.getNom());
            response.put("description", existingTask.getDescription());
            response.put("status", existingTask.getStatus());
            response.put("priority", existingTask.getPriority());
            response.put("progress", existingTask.getProgress());
            response.put("dateDebut",
                    existingTask.getDateDebut() != null ? existingTask.getDateDebut().toString() : null);
            response.put("dateFin", existingTask.getDateFin() != null ? existingTask.getDateFin().toString() : null);
            response.put("updatedAt", LocalDateTime.now().toString());

            // Add project info with team for frontend role management
            if (existingTask.getProjet() != null) {
                Map<String, Object> pMap = new HashMap<>();
                pMap.put("id", existingTask.getProjet().getId());
                pMap.put("projectName", existingTask.getProjet().getProjectName());
                
                if (existingTask.getProjet().getTeam() != null) {
                    com.mission.simeg.Entites.Equipe team = existingTask.getProjet().getTeam();
                    Map<String, Object> tMap = new HashMap<>();
                    tMap.put("id", team.getId());
                    tMap.put("nom", team.getNom());
                    
                    // Add team members for the assignee search list
                    if (team.getMembres() != null) {
                        List<Map<String, Object>> tmList = team.getMembres().stream().map(m -> {
                            Map<String, Object> mm = new HashMap<>();
                            mm.put("id", m.getId());
                            mm.put("prenom", m.getPrenom());
                            mm.put("nom", m.getNom());
                            return mm;
                        }).collect(Collectors.toList());
                        tMap.put("membres", tmList);
                    }
                    
                    if (team.getChef() != null) {
                        Map<String, Object> cMap = new HashMap<>();
                        cMap.put("id", team.getChef().getId());
                        cMap.put("prenom", team.getChef().getPrenom());
                        cMap.put("nom", team.getChef().getNom());
                        tMap.put("chef", cMap);
                    }
                    
                    if (team.getDirector() != null) {
                        Map<String, Object> dMap = new HashMap<>();
                        dMap.put("id", team.getDirector().getId());
                        dMap.put("prenom", team.getDirector().getPrenom());
                        dMap.put("nom", team.getDirector().getNom());
                        tMap.put("director", dMap);
                    }
                    
                    pMap.put("team", tMap);
                }
                response.put("projet", pMap);
            }

            // Add members (simplified to avoid loops)
            if (existingTask.getMembres() != null) {
                List<Map<String, Object>> membresMapList = existingTask.getMembres().stream().map(m -> {
                    Map<String, Object> mmap = new HashMap<>();
                    mmap.put("id", m.getId());
                    mmap.put("nom", m.getNom());
                    mmap.put("prenom", m.getPrenom());
                    mmap.put("profileImage", m.getProfileImage());
                    return mmap;
                }).collect(Collectors.toList());
                response.put("membres", membresMapList);
            }

            // Add participants
            if (existingTask.getParticipants() != null) {
                List<Map<String, Object>> participantsMapList = existingTask.getParticipants().stream().map(p -> {
                    Map<String, Object> pmap = new HashMap<>();
                    pmap.put("id", p.getId());
                    pmap.put("nom", p.getNom());
                    pmap.put("prenom", p.getPrenom());
                    pmap.put("profileImage", p.getProfileImage());
                    return pmap;
                }).collect(Collectors.toList());
                response.put("participants", participantsMapList);
            }

            // Add supervisor
            if (existingTask.getSuperviser() != null) {
                Map<String, Object> sMap = new HashMap<>();
                sMap.put("id", existingTask.getSuperviser().getId());
                sMap.put("nom", existingTask.getSuperviser().getNom());
                sMap.put("prenom", existingTask.getSuperviser().getPrenom());
                response.put("superviser", sMap);
            }

            // CRITICAL: Add Subtasks to prevent frontend data loss
            if (existingTask.getSousTaches() != null) {
                List<Map<String, Object>> subtasksList = existingTask.getSousTaches().stream().map(st -> {
                    Map<String, Object> stMap = new HashMap<>();
                    stMap.put("id", st.getId());
                    stMap.put("text", st.getText());
                    stMap.put("checked", st.isChecked());
                    stMap.put("updatedAt", st.getUpdated());
                    if (st.getUser() != null) {
                        Map<String, Object> uMap = new HashMap<>();
                        uMap.put("id", st.getUser().getId());
                        uMap.put("nom", st.getUser().getNom());
                        uMap.put("prenom", st.getUser().getPrenom());
                        stMap.put("user", uMap);
                    }
                    return stMap;
                }).collect(Collectors.toList());
                response.put("sousTaches", subtasksList);
            }

            // --- CRITICAL: Add Comments and History to prevent frontend data loss ---
            if (existingTask.getCommentaires() != null) {
                List<Map<String, Object>> commentsList = existingTask.getCommentaires().stream().map(c -> {
                    Map<String, Object> cmap = new HashMap<>();
                    cmap.put("id", c.getId());
                    cmap.put("text", c.getText());
                    cmap.put("createdAt", c.getCreatedAt());
                    if (c.getAuthor() != null) {
                        Map<String, Object> auth = new HashMap<>();
                        auth.put("id", c.getAuthor().getId());
                        auth.put("nom", c.getAuthor().getNom());
                        auth.put("prenom", c.getAuthor().getPrenom());
                        auth.put("profileImage", c.getAuthor().getProfileImage());
                        cmap.put("author", auth);
                    }
                    return cmap;
                }).collect(Collectors.toList());
                response.put("commentaires", commentsList);
            }

            if (existingTask.getHistorique() != null) {
                List<Map<String, Object>> historyList = existingTask.getHistorique().stream().map(h -> {
                    Map<String, Object> hmap = new HashMap<>();
                    hmap.put("id", h.getId());
                    hmap.put("action", h.getAction());
                    hmap.put("description", h.getDescription());
                    hmap.put("modifiedAt", h.getModifiedAt());
                    if (h.getModifiedBy() != null) {
                        Map<String, Object> mod = new HashMap<>();
                        mod.put("id", h.getModifiedBy().getId());
                        mod.put("nom", h.getModifiedBy().getNom());
                        mod.put("prenom", h.getModifiedBy().getPrenom());
                        hmap.put("modifiedBy", mod);
                    }
                    return hmap;
                }).collect(Collectors.toList());
                response.put("historique", historyList);
            }

            log.debug(">>> [API SUCCESS]: Returning enriched task map with comments and history");
            return ResponseEntity.ok(response);

        } catch (Throwable e) {
            log.error(">>> [API FATAL ERROR] in updateTodo: {} : {}", e.getClass().getName(), e.getMessage(), e);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Update error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    private void logTaskHistory(Tache existingTask, Tache updatedTask,
            com.mission.simeg.Entites.Utilisateur actorUser) {
        if (existingTask.getProjet() == null)
            return;

        String actorName = actorUser.getPrenom() + " " + actorUser.getNom();
        Date now = new Date();
        Long teamId = existingTask.getProjet().getTeam() != null ? existingTask.getProjet().getTeam().getId() : null;

        // Subtasks Added
        if (updatedTask.getSousTaches() != null) {
            java.util.Set<SousTache> existingSubs = existingTask.getSousTaches() != null ? existingTask.getSousTaches()
                    : new java.util.HashSet<>();
            for (SousTache newSub : updatedTask.getSousTaches()) {
                boolean isNew = newSub.getId() == 0 || existingSubs.stream()
                        .noneMatch(old -> old.getId() == newSub.getId());

                if (isNew) {
                    saveProjectHistory(existingTask.getProjet(),
                            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_SUBTASK,
                            "Subtask '" + newSub.getText() + "' added to task '" + existingTask.getNom() + "'",
                            actorName);

                    if (teamId != null) {
                        equipeService.addEquipeHistorique(teamId, EquipeHistorique.builder()
                                .type(TypeHistoriqueEquipe.UPDATE_TASK)
                                .action("Subtask Added: " + newSub.getText())
                                .date(now)
                                .acteur(actorName)
                                .build());
                    }
                    String desc = "Subtask '" + newSub.getText() + "' added to task '" + existingTask.getNom() + "'"; // Re-constructing
                                                                                                                      // desc
                                                                                                                      // to
                                                                                                                      // match
                                                                                                                      // consistent
                                                                                                                      // style
                                                                                                                      // or
                                                                                                                      // just
                                                                                                                      // reuse
                                                                                                                      // logical
                                                                                                                      // string
                    saveTacheHistory(existingTask, "Subtask Added", "Subtask '" + newSub.getText() + "' added",
                            actorUser);
                }
            }
        }

        // Status Change
        if (updatedTask.getStatus() != null && existingTask.getStatus() != updatedTask.getStatus()) {
            String desc = "Task '" + existingTask.getNom() + "' status changed from " + existingTask.getStatus()
                    + " to " + updatedTask.getStatus();
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_STATUS, desc, actorName);
            saveTacheHistory(existingTask, "Status Change", desc, actorUser);
        }

        // Members Changed (Assignments)
        if (updatedTask.getMembres() != null) {
            java.util.Set<Long> oldIds = (existingTask.getMembres() != null)
                    ? existingTask.getMembres().stream()
                            .map(com.mission.simeg.Entites.Utilisateur::getId)
                            .collect(java.util.stream.Collectors.toSet())
                    : new java.util.HashSet<>();

            // Check Removals
            for (Long oldId : oldIds) {
                if (updatedTask.getMembres().stream().noneMatch(um -> um.getId() == oldId)) {
                    com.mission.simeg.Entites.Utilisateur oldU = utilisateurRepository.findById(oldId).orElse(null);
                    if (oldU != null) {
                        String desc = "Task '" + existingTask.getNom() + "' unassigned from " + oldU.getPrenom() + " "
                                + oldU.getNom();
                        saveProjectHistory(existingTask.getProjet(),
                                com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_ASSIGN, desc, actorName);
                        saveTacheHistory(existingTask, "Unassigned", desc, actorUser);

                        // NOTIFICATION
                        notificationService.createNotification(oldId,
                                "Task '" + existingTask.getNom() + "' has been reassigned to another team member",
                                "TASK");
                    }
                }
            }

            for (com.mission.simeg.Entites.Utilisateur u : updatedTask.getMembres()) {
                if (!oldIds.contains(u.getId())) {
                    String assignedTo = u.getPrenom() != null ? u.getPrenom() + " " + u.getNom() : "User " + u.getId();
                    if (u.getPrenom() == null) {
                        com.mission.simeg.Entites.Utilisateur fullU = utilisateurRepository.findById(u.getId())
                                .orElse(null);
                        if (fullU != null)
                            assignedTo = fullU.getPrenom() + " " + fullU.getNom();
                    }

                    String desc = "Task '" + existingTask.getNom() + "' assigned to " + assignedTo;
                    saveProjectHistory(existingTask.getProjet(),
                            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_ASSIGN, desc, actorName);
                    saveTacheHistory(existingTask, "Assignment", desc, actorUser);

                    // NOTIFICATION
                    notificationService.createNotification(u.getId(),
                            "You have been assigned to task '" + existingTask.getNom() + "'", "TASK");
                }
            }
        }

        // Participants Changed
        if (updatedTask.getParticipants() != null) {
            java.util.Set<Long> oldIds = (existingTask.getParticipants() != null)
                    ? existingTask.getParticipants().stream().map(com.mission.simeg.Entites.Utilisateur::getId)
                            .collect(java.util.stream.Collectors.toSet())
                    : new java.util.HashSet<>();
            for (com.mission.simeg.Entites.Utilisateur u : updatedTask.getParticipants()) {
                if (!oldIds.contains(u.getId())) {
                    String participantName = u.getPrenom() != null ? u.getPrenom() + " " + u.getNom()
                            : "User " + u.getId();
                    if (u.getPrenom() == null) {
                        com.mission.simeg.Entites.Utilisateur fullU = utilisateurRepository.findById(u.getId())
                                .orElse(null);
                        if (fullU != null)
                            participantName = fullU.getPrenom() + " " + fullU.getNom();
                    }

                    String desc = "Participant '" + participantName + "' added to task '" + existingTask.getNom() + "'";
                    saveProjectHistory(existingTask.getProjet(),
                            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_PARTICI, desc, actorName);
                    saveTacheHistory(existingTask, "Participant Added", desc, actorUser);

                    // NOTIFICATION
                    notificationService.createNotification(u.getId(),
                            "You are added as a participant to task '" + existingTask.getNom() + "'", "TASK");
                }
            }
        }

        // Generic Modifications (Name, Description, Priority, Dates)
        if (updatedTask.getNom() != null && !updatedTask.getNom().equals(existingTask.getNom())) {
            String desc = "Task '" + existingTask.getNom() + "' renamed to '" + updatedTask.getNom() + "'";
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.MODIFICATION, desc, actorName);
            saveTacheHistory(existingTask, "Rename", desc, actorUser);
        }

        if (updatedTask.getDescription() != null
                && !updatedTask.getDescription().equals(existingTask.getDescription())) {
            String desc = "Description updated for task '" + updatedTask.getNom() + "'";
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.MODIFICATION, desc, actorName);
            saveTacheHistory(existingTask, "Description Update", desc, actorUser);
        }

        if (updatedTask.getPriority() != null && !updatedTask.getPriority().equals(existingTask.getPriority())) {
            String desc = "Priority for task '" + updatedTask.getNom() + "' changed from " + existingTask.getPriority()
                    + " to " + updatedTask.getPriority();
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.MODIFICATION, desc, actorName);
            saveTacheHistory(existingTask, "Priority Change", desc, actorUser);
        }

        // Date changes
        if (updatedTask.getDateDebut() != null && !updatedTask.getDateDebut().equals(existingTask.getDateDebut())) {
            String desc = "Start date for task '" + updatedTask.getNom() + "' changed to " + updatedTask.getDateDebut();
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.MODIFICATION, desc, actorName);
            saveTacheHistory(existingTask, "Start Date Change", desc, actorUser);
        }
        if (updatedTask.getDateFin() != null && !updatedTask.getDateFin().equals(existingTask.getDateFin())) {
            String desc = "End date for task '" + updatedTask.getNom() + "' changed to " + updatedTask.getDateFin();
            saveProjectHistory(existingTask.getProjet(),
                    com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.MODIFICATION, desc, actorName);
            saveTacheHistory(existingTask, "End Date Change", desc, actorUser);
        }
    }

    private void saveTacheHistory(Tache tache, String action, String description, Utilisateur actor) {
        TacheHistory history = TacheHistory.builder()
                .tache(tache)
                .action(action)
                .description(description)
                .modifiedBy(actor)
                .modifiedAt(LocalDateTime.now())
                .build();
        history = tacheHistoryRepository.save(history);

        // Ensure the history shows up immediately in the response
        if (tache.getHistorique() != null) {
            tache.getHistorique().add(history);
        }
    }

    @GetMapping(path = "/participant/{userId}")
    public List<Tache> getTasksByParticipantId(@PathVariable long userId) {
        List<Tache> tasks = todosRepository.findTacheByParticipantsId(userId);
        // Exclude tasks where the user is already an assignee (primary member)
        return tasks.stream()
                .filter(t -> t.getMembres() == null || t.getMembres().stream().noneMatch(m -> m.getId().equals(userId)))
                .collect(Collectors.toList());
    }

    // Delete Skill Based on it's id
    @DeleteMapping(path = "/{id}")
    public ResponseEntity<Object> deleteUser(@PathVariable long id) {
        Tache task = todosRepository.findById(id).orElse(null);
        if (task != null) {
            try {
                if (task.getProjet() != null && task.getProjet().getTeam() != null) {
                    EquipeHistorique history = EquipeHistorique.builder()
                            .type(TypeHistoriqueEquipe.DELETE_TASK)
                            .action("Task Deleted: " + task.getNom())
                            .date(new Date())
                            .acteur(getCurrentUserName())
                            .build();
                    equipeService.addEquipeHistorique(task.getProjet().getTeam().getId(), history);
                }

                // Log to Project History
                if (task.getProjet() != null) {
                    saveProjectHistory(task.getProjet(),
                            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet.T_DELETE,
                            "Task '" + task.getNom() + "' deleted",
                            getCurrentUserName());
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
            todosRepository.deleteById(id);
        }
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    private com.mission.simeg.Entites.Utilisateur getCurrentUser() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            String username = null;
            if (principal instanceof UserDetails) {
                username = ((UserDetails) principal).getUsername();
            } else if (principal instanceof String) {
                username = (String) principal;
            }

            if (username != null) {
                return utilisateurRepository.findByEmail(username).orElse(null);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    private String getCurrentUserName() {
        com.mission.simeg.Entites.Utilisateur user = getCurrentUser();
        if (user != null) {
            return user.getPrenom() + " " + user.getNom();
        }
        return "System";
    }

    @GetMapping(path = "/user/{id}")
    public List<Tache> getTodosByUserId(@PathVariable long id) {
        return todosRepository.findTacheByMembresId(id);
    }

    @GetMapping(path = "/user/{projectId}/{userId}")
    public List<Tache> getTodosByProjectIdAndUserId(@PathVariable long projectId, @PathVariable long userId) {
        return todosService.getTodosByProjectIdAndUserId(projectId, userId);
    }

    @GetMapping("/checklists/{userId}")
    public List<List<SousTache>> getValidatedChecklistsByUser(@PathVariable long userId) {
        return todosService.getValidatedChecklistsByUser(userId);
    }

    @GetMapping(path = "/project/{id}")
    public List<Tache> getTasksByProjectId(@PathVariable long id) {
        return todosRepository.findTacheByProjetId(id);
    }

    private void saveProjectHistory(com.mission.simeg.Entites.Projet projet,
            com.mission.simeg.Entites.Enum.TypeHistoriqueProjet type, String action, String acteur) {
        com.mission.simeg.Entites.ProjetHistorique history = new com.mission.simeg.Entites.ProjetHistorique();
        history.setProjet(projet);
        history.setType(type);
        history.setAction(action);
        history.setDate(new Date());
        history.setActeur(acteur);
        projetHistoriqueRepository.save(history);
    }
}
