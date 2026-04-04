package com.mission.simeg.Services;

import com.mission.simeg.Entites.LeaveRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LeaveRequestService {

    // Create a new leave request
    LeaveRequest createRequest(LeaveRequest request, Long requesterId);

    // Get all requests
    List<LeaveRequest> getAllRequests();

    // Get request by ID
    Optional<LeaveRequest> getRequestById(Long id);

    // Get requests by requester
    List<LeaveRequest> getRequestsByRequester(Long requesterId);

    // Get pending requests for an approver
    List<LeaveRequest> getPendingRequestsForApprover(Long approverId);

    // Get all requests for an approver (history)
    List<LeaveRequest> getHistoryByApprover(Long approverId);

    // Approve a request
    LeaveRequest approveRequest(Long requestId, Long approverId);

    // Reject a request
    LeaveRequest rejectRequest(Long requestId, Long approverId, String reason);

    // Cancel a request (by requester)
    LeaveRequest cancelRequest(Long requestId, Long requesterId);

    // Get approved leaves for calendar (all or by user)
    List<LeaveRequest> getApprovedLeavesForCalendar(LocalDate startDate, LocalDate endDate);

    // Get approved leaves for a specific user
    List<LeaveRequest> getApprovedLeavesByUser(Long userId);

    // Get all approved leaves (for Director General)
    List<LeaveRequest> getAllApprovedLeaves();

    // Count pending requests for approver
    Long countPendingForApprover(Long approverId);

    // Delete request
    void deleteRequest(Long id);

    // Get employees on leave TODAY for a specific team
    List<LeaveRequest> getEmployeesOnLeaveToday(Long teamId);

    // Get employees on leave TODAY for all manager's teams
    List<LeaveRequest> getEmployeesOnLeaveTodayForManager(Long managerId);

    // Get all team leaves (requests/approved) for manager view calendar
    List<LeaveRequest> getTeamLeavesForMonth(Long managerId, int month, int year);

    // AI-Driven Risk Analysis
    com.mission.simeg.DTO.LeaveRiskAnalysisDTO analyzeRisk(Long requestId);
}
