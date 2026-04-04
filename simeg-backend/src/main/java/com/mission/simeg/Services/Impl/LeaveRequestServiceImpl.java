package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Repositories.LeaveRequestRepository;
import com.mission.simeg.Services.LeaveRequestService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
public class LeaveRequestServiceImpl implements LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final com.mission.simeg.Repositories.UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;
    private final com.mission.simeg.Repositories.TacheRepository tacheRepository;
    private final com.mission.simeg.Services.AI.AIChatService aiChatService;

    public LeaveRequestServiceImpl(
            LeaveRequestRepository leaveRequestRepository,
            com.mission.simeg.Repositories.UtilisateurRepository utilisateurRepository,
            com.mission.simeg.Services.NotificationService notificationService,
            com.mission.simeg.Repositories.TacheRepository tacheRepository,
            @org.springframework.context.annotation.Lazy com.mission.simeg.Services.AI.AIChatService aiChatService) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.notificationService = notificationService;
        this.tacheRepository = tacheRepository;
        this.aiChatService = aiChatService;
    }

    @Override
    @Transactional
    public LeaveRequest createRequest(LeaveRequest request, Long requesterId) {
        Utilisateur requester = utilisateurRepository.findById(requesterId)
                .orElseThrow(() -> new RuntimeException("Requester not found"));

        request.setRequester(requester);
        request.setStatus(LeaveRequestStatus.PENDING);

        // Check for overlapping leaves for the same user
        List<LeaveRequest> overlappingLeaves = leaveRequestRepository.findOverlappingLeavesForUser(
                requesterId, request.getStartDate(), request.getEndDate());

        for (LeaveRequest existing : overlappingLeaves) {
            if (isActuallyOverlapping(request, existing)) {
                throw new RuntimeException(
                        "Vous avez déjà une demande de congé (Approuvée ou En attente) qui chevauche cette période : "
                                + existing.getStartDate() + " au " + existing.getEndDate() + " ("
                                + existing.getLeaveType() + ")");
            }
        }

        // Balance Check
        double requestedDays = request.getTotalDays();
        if (request.getLeaveType() != null) {
            // Sick leave mandatory attachment check (Temporarily disabled)
            /*
             * if (request.getLeaveType() == com.mission.simeg.Entites.Enum.LeaveType.SICK
             * && (request.getAttachmentPath() == null ||
             * request.getAttachmentPath().isEmpty())) {
             * throw new
             * RuntimeException("Un justificatif médical (PDF) est obligatoire pour une demande de congé maladie."
             * );
             * }
             */

            switch (request.getLeaveType()) {
                case ANNUAL:
                    if (requester.getAnnualLeaveBalance() == null
                            || requester.getAnnualLeaveBalance() < requestedDays) {
                        throw new RuntimeException("Insufficient annual leave balance. Available: " +
                                (requester.getAnnualLeaveBalance() != null ? requester.getAnnualLeaveBalance() : 0));
                    }
                    break;
                case SICK:
                    // Sick leave check disabled to allow negative balance
                    // if (requester.getSickLeaveBalance() == null ||
                    // requester.getSickLeaveBalance() < requestedDays) {
                    // throw new RuntimeException("Insufficient sick leave balance. Available: " +
                    // (requester.getSickLeaveBalance() != null ? requester.getSickLeaveBalance() :
                    // 0));
                    // }
                    break;
                default:
                    break;
            }
        }

        // Determine approver based on requester's role
        Utilisateur approver = determineApprover(requester);
        request.setApprover(approver);
        request.setCreatedAt(LocalDateTime.now());

        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // Notify Approver (Manager)
        if (approver != null) {
            try {
                notificationService.createNotification(approver.getId(),
                        requester.getPrenom() + " " + requester.getNom()
                                + " a soumis une demande de congé (" + request.getLeaveType()
                                + ") en attente de votre validation.",
                        "LEAVE");
            } catch (Exception e) {
                System.err.println("Notification failed for approver: " + e.getMessage());
            }
        }

        // Notify RH Team if it's a SICK leave
        if (request.getLeaveType() == com.mission.simeg.Entites.Enum.LeaveType.SICK) {
            try {
                notificationService.notifyRH(
                        "Nouvelle demande de congé maladie de " + requester.getPrenom() + " " + requester.getNom()
                                + " (Justificatif joint).",
                        "LEAVE");
            } catch (Exception e) {
                System.err.println("Notification failed for RH: " + e.getMessage());
            }
        }

        // Notify Admins
        try {
            notificationService.notifyAdmins(
                    "New leave request submitted by " + requester.getPrenom() + " " + requester.getNom(), "LEAVE");
        } catch (Exception e) {
            System.err.println("Notification failed for admins: " + e.getMessage());
        }

        return savedRequest;
    }

    /**
     * Determines the appropriate approver based on the organizational hierarchy
     * (N+1):
     * - Uses the supervisor field from the org chart
     * - If no supervisor exists, falls back to role-based logic
     * - ADMINISTRATEUR can self-approve
     */
    private Utilisateur determineApprover(Utilisateur requester) {
        TypeUser requesterType = requester.getType();

        if (requesterType == null) {
            return findUserByRole(TypeUser.ADMINISTRATEUR);
        }

        // ADMINISTRATEUR can self-approve
        if (requesterType == TypeUser.ADMINISTRATEUR) {
            return requester;
        }

        // Priority 1: Use organizational hierarchy (supervisor field)
        if (requester.getSupervisor() != null) {
            return requester.getSupervisor();
        }

        // Priority 2: Fallback to role-based logic if no supervisor is set
        switch (requesterType) {
            case EMPLOYE:
                // Find the manager of the requester's team
                if (requester.getEquipes() != null && !requester.getEquipes().isEmpty()) {
                    // Get the first team's chef (manager)
                    return requester.getEquipes().iterator().next().getChef();
                }
                // Fallback: find any manager
                return findUserByRole(TypeUser.MANAGER);

            case MANAGER:
                // Manager reports to Director
                return findUserByRole(TypeUser.DIRECTOR);

            case DIRECTOR:
                // Director reports to Director General (ADMINISTRATEUR)
                return findDirectorGeneral();

            case RH:
                // HR reports to Director
                return findUserByRole(TypeUser.DIRECTOR);

            case FINANCIAL:
                // Financial reports to Director
                return findUserByRole(TypeUser.DIRECTOR);

            default:
                // Default to admin
                return findUserByRole(TypeUser.ADMINISTRATEUR);
        }
    }

    private Utilisateur findUserByRole(TypeUser type) {
        List<Utilisateur> users = utilisateurRepository.findByType(type);
        if (users.isEmpty()) {
            // Fallback to admin
            users = utilisateurRepository.findByType(TypeUser.ADMINISTRATEUR);
        }
        return users.isEmpty() ? null : users.get(0);
    }

    private Utilisateur findDirectorGeneral() {
        // First try to find ADMINISTRATEUR (acting as Director General)
        List<Utilisateur> admins = utilisateurRepository.findByType(TypeUser.ADMINISTRATEUR);
        return admins.isEmpty() ? null : admins.get(0);
    }

    @Override
    public List<LeaveRequest> getAllRequests() {
        return leaveRequestRepository.findAll();
    }

    @Override
    public Optional<LeaveRequest> getRequestById(Long id) {
        return leaveRequestRepository.findById(id);
    }

    @Override
    public List<LeaveRequest> getRequestsByRequester(Long requesterId) {
        return leaveRequestRepository.findByRequesterId(requesterId);
    }

    @Override
    public List<LeaveRequest> getPendingRequestsForApprover(Long approverId) {
        return leaveRequestRepository.findPendingRequestsForApprover(approverId);
    }

    @Override
    public List<LeaveRequest> getHistoryByApprover(Long approverId) {
        return leaveRequestRepository.findByApproverId(approverId);
    }

    @Override
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public LeaveRequest approveRequest(Long requestId, Long approverId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        // Verify the approver is authorized
        if (!request.getApprover().getId().equals(approverId)) {
            throw new RuntimeException("You are not authorized to approve this request");
        }

        // Safety check: ensure no other APPROVED leave overlaps with this one
        List<LeaveRequest> overlapping = leaveRequestRepository.findOverlappingLeavesForUser(
                request.getRequester().getId(), request.getStartDate(), request.getEndDate());
        for (LeaveRequest other : overlapping) {
            if (other.getStatus() == LeaveRequestStatus.APPROVED && !other.getId().equals(requestId)
                    && isActuallyOverlapping(request, other)) {
                throw new RuntimeException(
                        "Impossible d'approuver : Ce congé chevauche un autre congé déjà approuvé pour cet utilisateur.");
            }
        }

        request.setStatus(LeaveRequestStatus.APPROVED);
        request.setApprovalDate(LocalDateTime.now());

        // NOTE: Balance deduction is handled by LeaveBalanceSchedulerService
        // which recalculates: (monthsAccrued * 1.83) - takenDays
        // Deducting here would cause double-deduction

        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // INTELLIGENT CALENDAR CLEANING: Remove tasks during leave period
        cleanTasksDuringLeave(request);

        // Notify Requester
        Utilisateur requester = request.getRequester();
        notificationService.createNotification(requester.getId(),
                "Your leave request has been APPROVED.", "LEAVE");

        // Notify team manager and director about the approved leave
        if (requester.getEquipes() != null && !requester.getEquipes().isEmpty()) {
            requester.getEquipes().forEach(team -> {
                // Notify team manager (chef)
                if (team.getChef() != null && !team.getChef().getId().equals(approverId)) {
                    notificationService.createNotification(team.getChef().getId(),
                            requester.getPrenom() + " " + requester.getNom() +
                                    " will be on leave from " + request.getStartDate() +
                                    " to " + request.getEndDate(),
                            "LEAVE");
                }

                // Notify team director
                if (team.getDirector() != null && !team.getDirector().getId().equals(approverId)) {
                    notificationService.createNotification(team.getDirector().getId(),
                            requester.getPrenom() + " " + requester.getNom() +
                                    " will be on leave from " + request.getStartDate() +
                                    " to " + request.getEndDate(),
                            "LEAVE");
                }
            });
        }

        // Notify Admins
        notificationService.notifyAdmins(
                "Leave request for " + request.getRequester().getPrenom() + " has been approved.", "LEAVE");

        return savedRequest;
    }

    @Override
    @Transactional
    public LeaveRequest rejectRequest(Long requestId, Long approverId, String reason) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        // Verify the approver is authorized
        if (!request.getApprover().getId().equals(approverId)) {
            throw new RuntimeException("You are not authorized to reject this request");
        }

        request.setStatus(LeaveRequestStatus.REJECTED);
        request.setRejectionReason(reason);
        request.setApprovalDate(LocalDateTime.now());

        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // Notify Requester
        notificationService.createNotification(request.getRequester().getId(),
                "Your leave request has been REJECTED. Reason: " + reason, "LEAVE");

        // Notify Admins
        notificationService.notifyAdmins(
                "Leave request for " + request.getRequester().getPrenom() + " has been rejected.", "LEAVE");

        return savedRequest;
    }

    @Override
    @Transactional
    @org.springframework.cache.annotation.CacheEvict(value = { "users", "users_list", "org_chart" }, allEntries = true)
    public LeaveRequest cancelRequest(Long requestId, Long userId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        boolean isRequester = request.getRequester().getId().equals(userId);
        boolean isApprover = (request.getApprover() != null && request.getApprover().getId().equals(userId));

        if (!isRequester && !isApprover) {
            throw new RuntimeException("You are not authorized to cancel this request");
        }

        // Requester can only cancel PENDING requests
        if (isRequester && !isApprover && request.getStatus() != LeaveRequestStatus.PENDING) {
            throw new RuntimeException(
                    "You can only cancel your own pending requests. Approved requests must be cancelled by your manager.");
        }

        // Approver can cancel PENDING or APPROVED requests
        if (isApprover && (request.getStatus() != LeaveRequestStatus.PENDING
                && request.getStatus() != LeaveRequestStatus.APPROVED)) {
            throw new RuntimeException("This request status cannot be cancelled");
        }

        request.setStatus(LeaveRequestStatus.CANCELLED);
        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // Notify Requester if manager cancelled it
        if (isApprover && !isRequester) {
            notificationService.createNotification(request.getRequester().getId(),
                    "Votre congé (" + request.getLeaveType() + ") a été ANNULÉ par votre responsable.", "LEAVE");
        }

        return savedRequest;
    }

    @Override
    public List<LeaveRequest> getApprovedLeavesForCalendar(LocalDate startDate, LocalDate endDate) {
        return leaveRequestRepository.findApprovedLeavesInDateRange(
                LeaveRequestStatus.APPROVED, startDate, endDate);
    }

    @Override
    public List<LeaveRequest> getApprovedLeavesByUser(Long userId) {
        return leaveRequestRepository.findApprovedLeavesByUserId(userId);
    }

    @Override
    public List<LeaveRequest> getAllApprovedLeaves() {
        return leaveRequestRepository.findByStatusOrderByStartDateAsc(LeaveRequestStatus.APPROVED);
    }

    @Override
    public Long countPendingForApprover(Long approverId) {
        return leaveRequestRepository.countPendingByApproverId(approverId);
    }

    @Override
    @Transactional
    public void deleteRequest(Long id) {
        leaveRequestRepository.deleteById(id);
    }

    @Override
    public List<LeaveRequest> getEmployeesOnLeaveToday(Long teamId) {
        LocalDate today = LocalDate.now();
        List<LeaveRequest> allLeavesToday = leaveRequestRepository.findApprovedLeavesOnDate(today);

        // Filter to only include employees from the specified team
        return allLeavesToday.stream()
                .filter(leave -> {
                    Utilisateur requester = leave.getRequester();
                    return requester.getEquipes() != null &&
                            requester.getEquipes().stream()
                                    .anyMatch(team -> Objects.equals(team.getId(), teamId));
                })
                .toList();
    }

    @Override
    public List<LeaveRequest> getEmployeesOnLeaveTodayForManager(Long managerId) {
        LocalDate today = LocalDate.now();
        List<LeaveRequest> allLeavesToday = leaveRequestRepository.findApprovedLeavesOnDate(today);

        // Verify manager exists
        if (!utilisateurRepository.existsById(managerId)) {
            throw new RuntimeException("Manager not found");
        }

        return allLeavesToday.stream()
                .filter(leave -> {
                    Utilisateur requester = leave.getRequester();
                    if (requester.getEquipes() == null)
                        return false;

                    return requester.getEquipes().stream()
                            .anyMatch(team -> (team.getChef() != null
                                    && Objects.equals(team.getChef().getId(), managerId)) ||
                                    (team.getDirector() != null
                                            && Objects.equals(team.getDirector().getId(), managerId)));
                })
                .toList();
    }

    @Override
    public List<LeaveRequest> getTeamLeavesForMonth(Long managerId, int month, int year) {
        // Construct start and end dates for the query
        LocalDate startOfMonth = LocalDate.of(year, month, 1);
        LocalDate endOfMonth = startOfMonth.withDayOfMonth(startOfMonth.lengthOfMonth());

        return leaveRequestRepository.findTeamLeavesForMonth(managerId, month, year, startOfMonth, endOfMonth);
    }

    @Transactional
    protected void cleanTasksDuringLeave(LeaveRequest leave) {
        Utilisateur user = leave.getRequester();
        LocalDate start = leave.getStartDate();
        LocalDate end = leave.getEndDate();

        log.info(">>> [CALENDAR CLEANING] Checking tasks for {} between {} and {}",
                user.getNom(), start, end);

        // Find all tasks where user is assigned during this period
        List<com.mission.simeg.Entites.Tache> overlappingTasks = tacheRepository.findOverlappingTasksForUser(
                user.getId(), start, end);

        for (com.mission.simeg.Entites.Tache task : overlappingTasks) {
            log.info(">>> [CALENDAR CLEANING] Removing user from Task: {} (Overlaps with leave)", task.getNom());

            // Remove user from membres
            if (task.getMembres() != null) {
                task.getMembres().removeIf(u -> u.getId().equals(user.getId()));
            }

            // Also remove from participants to be thorough
            if (task.getParticipants() != null) {
                task.getParticipants().removeIf(u -> u.getId().equals(user.getId()));
            }

            tacheRepository.save(task);

            // Notify user about the task removal due to leave
            notificationService.createNotification(user.getId(),
                    "Information : La tâche '" + task.getNom()
                            + "' a été retirée de votre calendrier car elle chevauche votre congé approuvé.",
                    "TASK");
        }
    }

    @Override
    public com.mission.simeg.DTO.LeaveRiskAnalysisDTO analyzeRisk(Long requestId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("LeaveRequest not found"));

        Utilisateur user = request.getRequester();
        LocalDate start = request.getStartDate();
        LocalDate end = request.getEndDate();

        List<com.mission.simeg.Entites.Tache> overlappingTasks = tacheRepository.findOverlappingTasksForUser(
                user.getId(), start, end);

        List<com.mission.simeg.DTO.LeaveRiskAnalysisDTO.OverlappingTaskDTO> taskDTOs = overlappingTasks.stream()
                .map(t -> com.mission.simeg.DTO.LeaveRiskAnalysisDTO.OverlappingTaskDTO.builder()
                        .id(t.getId())
                        .nom(t.getNom())
                        .projectName(t.getProjet() != null ? t.getProjet().getProjectName() : "N/A")
                        .priority(t.getPriority() != null ? t.getPriority() : "MEDIUM")
                        .progress(t.getProgress())
                        .deadline(t.getDateFin() != null ? t.getDateFin().toString() : "N/A")
                        .build())
                .collect(Collectors.toList());

        // Find overlapping team leaves
        List<LeaveRequest> teamAbsences = leaveRequestRepository.findTeamOverlappingLeaves(user.getId(), start, end);
        List<com.mission.simeg.DTO.LeaveRiskAnalysisDTO.TeamOverlapDTO> teamDTOs = teamAbsences.stream()
                .map(la -> com.mission.simeg.DTO.LeaveRiskAnalysisDTO.TeamOverlapDTO.builder()
                        .employeeName(la.getRequester().getPrenom() + " " + la.getRequester().getNom())
                        .leaveType(la.getLeaveType() != null ? la.getLeaveType().toString() : "LEAVE")
                        .status(la.getStatus().toString())
                        .period(la.getStartDate() + " to " + la.getEndDate())
                        .build())
                .collect(Collectors.toList());

        // Simple scoring logic
        int score = 0;
        int criticalCount = 0;
        for (com.mission.simeg.Entites.Tache t : overlappingTasks) {
            String p = t.getPriority() != null ? t.getPriority().toUpperCase() : "MEDIUM";
            if (p.contains("CRITICAL") || p.contains("URGENT") || p.contains("HIGH")) {
                score += 35;
                criticalCount++;
            } else {
                score += 15;
            }
        }

        // Add risk if team members are also away
        if (!teamAbsences.isEmpty()) {
            score += (teamAbsences.size() * 15);
        }

        score = Math.min(100, score);

        String riskLevel = "LOW";
        if (score >= 75)
            riskLevel = "CRITICAL";
        else if (score >= 50)
            riskLevel = "HIGH";
        else if (score >= 25)
            riskLevel = "MEDIUM";

        // AI Recommendation Prompt - More detailed with project context
        StringBuilder teamContext = new StringBuilder();
        if (!teamAbsences.isEmpty()) {
            teamContext.append("\nATTENTION : D'autres membres de l'équipe sont absents sur cette période : ");
            teamAbsences.forEach(la -> teamContext.append(String.format("[%s : %s (%s)], ",
                    la.getRequester().getNom(), la.getStartDate(), la.getStatus())));
        }

        StringBuilder taskContext = new StringBuilder();
        overlappingTasks.forEach(t -> taskContext.append(String.format("- %s (Projet: %s, Priorité: %s, Fin: %s)\n",
                t.getNom(), t.getProjet() != null ? t.getProjet().getProjectName() : "N/A",
                t.getPriority(), t.getDateFin())));

        String prompt = String.format(
                "En tant qu'expert RH et chef de projet IA pour SIMEG, analyse le risque de cette demande de congé de %s %s (du %s au %s).\n\n"
                        +
                        "CONTEXTE TÂCHES :\n%s\n" +
                        "CONTEXTE ÉQUIPE : %s\n\n" +
                        "DONNÉES CALCULÉES : %d tâches impactées, %d critiques. Score de risque : %d/100 (Niveau: %s).\n\n"
                        +
                        "Rédige une recommandation professionnelle très courte (max 3 phrases). L'objectif est d'aider le manager à décider. "
                        +
                        "Si le score est critique, suggère un report ou une délégation.",
                user.getPrenom(), user.getNom(), start, end, taskContext.toString(), teamContext.toString(),
                overlappingTasks.size(), criticalCount, score, riskLevel);

        String recommendation;
        try {
            com.mission.simeg.DTO.AIChatRequest aiRequest = com.mission.simeg.DTO.AIChatRequest.builder()
                    .message(prompt)
                    .build();
            com.mission.simeg.DTO.AIChatResponse aiResponse = aiChatService.generateResponse(aiRequest, 1L);
            recommendation = aiResponse.getResponse();
        } catch (Exception e) {
            log.error("AI Analysis failed: {}", e.getMessage());
            recommendation = String.format(
                    "Attention : Ce collaborateur a %d tâches critiques et %d collègues absents sur cette période. Impact potentiel sur les délais.",
                    criticalCount, teamAbsences.size());
        }

        return com.mission.simeg.DTO.LeaveRiskAnalysisDTO.builder()
                .riskLevel(riskLevel)
                .riskScore(score)
                .aiRecommendation(recommendation)
                .overlappingTasks(taskDTOs)
                .criticalTasks(taskDTOs.stream()
                        .filter(t -> t.getPriority().equalsIgnoreCase("CRITICAL")
                                || t.getPriority().equalsIgnoreCase("HIGH"))
                        .collect(Collectors.toList()))
                .teamAbsences(teamDTOs)
                .totalOverlappingTasks(overlappingTasks.size())
                .build();
    }

    private boolean isActuallyOverlapping(LeaveRequest a, LeaveRequest b) {
        // Date-level check already done by repository, but let's be safe
        LocalDate startInt = a.getStartDate().isAfter(b.getStartDate()) ? a.getStartDate() : b.getStartDate();
        LocalDate endInt = a.getEndDate().isBefore(b.getEndDate()) ? a.getEndDate() : b.getEndDate();

        if (startInt.isAfter(endInt))
            return false;

        for (LocalDate date = startInt; !date.isAfter(endInt); date = date.plusDays(1)) {
            boolean aMorning = isMorningCovered(a, date);
            boolean aAfternoon = isAfternoonCovered(a, date);
            boolean bMorning = isMorningCovered(b, date);
            boolean bAfternoon = isAfternoonCovered(b, date);

            if ((aMorning && bMorning) || (aAfternoon && bAfternoon)) {
                return true;
            }
        }
        return false;
    }

    private boolean isMorningCovered(LeaveRequest lr, LocalDate date) {
        if (date.isBefore(lr.getStartDate()) || date.isAfter(lr.getEndDate()))
            return false;
        String startHalf = lr.getStartHalfDay() != null ? lr.getStartHalfDay() : "MORNING";
        if (date.isEqual(lr.getStartDate()))
            return "MORNING".equals(startHalf);
        return true;
    }

    private boolean isAfternoonCovered(LeaveRequest lr, LocalDate date) {
        if (date.isBefore(lr.getStartDate()) || date.isAfter(lr.getEndDate()))
            return false;
        String endHalf = lr.getEndHalfDay() != null ? lr.getEndHalfDay() : "AFTERNOON";
        if (date.isEqual(lr.getEndDate()))
            return "AFTERNOON".equals(endHalf);
        return true;
    }
}
