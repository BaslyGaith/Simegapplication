package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Repositories.LeaveRequestRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.LeaveRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LeaveRequestServiceImpl implements LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final com.mission.simeg.Repositories.UtilisateurRepository utilisateurRepository;
    private final com.mission.simeg.Services.NotificationService notificationService;

    @Override
    @Transactional
    public LeaveRequest createRequest(LeaveRequest request, Long requesterId) {
        Utilisateur requester = utilisateurRepository.findById(requesterId)
                .orElseThrow(() -> new RuntimeException("Requester not found"));

        request.setRequester(requester);
        request.setStatus(LeaveRequestStatus.PENDING);

        // Determine approver based on requester's role
        Utilisateur approver = determineApprover(requester);
        request.setApprover(approver);

        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // Notify Approver
        if (approver != null) {
            notificationService.createNotification(approver.getId(),
                    requester.getPrenom() + " " + requester.getNom()
                            + " has submitted a new leave request pending your approval.",
                    "LEAVE");
        }

        // Notify Admins
        notificationService.notifyAdmins(
                "New leave request submitted by " + requester.getPrenom() + " " + requester.getNom(), "LEAVE");

        return savedRequest;
    }

    /**
     * Determines the appropriate approver based on the requester's role:
     * - EMPLOYE -> Their team's MANAGER (chef)
     * - MANAGER -> DIRECTOR
     * - DIRECTOR -> DIRECTOR_GENERAL (ADMINISTRATEUR)
     * - ADMINISTRATEUR -> Self-approved
     */
    private Utilisateur determineApprover(Utilisateur requester) {
        TypeUser requesterType = requester.getType();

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

            case ADMINISTRATEUR:
                // Admin/DG can self-approve
                return requester;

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
    @Transactional
    public LeaveRequest approveRequest(Long requestId, Long approverId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        // Verify the approver is authorized
        if (!request.getApprover().getId().equals(approverId)) {
            throw new RuntimeException("You are not authorized to approve this request");
        }

        request.setStatus(LeaveRequestStatus.APPROVED);
        request.setApprovalDate(LocalDateTime.now());

        LeaveRequest savedRequest = leaveRequestRepository.save(request);

        // Notify Requester
        notificationService.createNotification(request.getRequester().getId(),
                "Your leave request has been APPROVED.", "LEAVE");

        // Notify team manager and director about the approved leave
        Utilisateur requester = request.getRequester();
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
    public LeaveRequest cancelRequest(Long requestId, Long requesterId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        // Only the requester can cancel their own request
        if (!request.getRequester().getId().equals(requesterId)) {
            throw new RuntimeException("You can only cancel your own requests");
        }

        // Can only cancel pending requests
        if (request.getStatus() != LeaveRequestStatus.PENDING) {
            throw new RuntimeException("Can only cancel pending requests");
        }

        request.setStatus(LeaveRequestStatus.CANCELLED);
        return leaveRequestRepository.save(request);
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

        // Get all teams managed by this manager (as chef or director)
        Utilisateur manager = utilisateurRepository.findById(managerId)
                .orElseThrow(() -> new RuntimeException("Manager not found"));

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
}
