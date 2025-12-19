package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

        // Find all requests by requester
        List<LeaveRequest> findByRequesterId(Long requesterId);

        // Find all pending requests for an approver
        List<LeaveRequest> findByApproverIdAndStatus(Long approverId, LeaveRequestStatus status);

        // Find all requests by status
        List<LeaveRequest> findByStatus(LeaveRequestStatus status);

        // Find requests that overlap with given dates (for calendar view)
        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.status = :status " +
                        "AND ((lr.startDate BETWEEN :startDate AND :endDate) " +
                        "OR (lr.endDate BETWEEN :startDate AND :endDate) " +
                        "OR (lr.startDate <= :startDate AND lr.endDate >= :endDate))")
        List<LeaveRequest> findApprovedLeavesInDateRange(
                        @Param("status") LeaveRequestStatus status,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Find all approved leaves for a specific user
        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.id = :userId AND lr.status = 'APPROVED'")
        List<LeaveRequest> findApprovedLeavesByUserId(@Param("userId") Long userId);

        // Find all approved leaves (for Director General view)
        List<LeaveRequest> findByStatusOrderByStartDateAsc(LeaveRequestStatus status);

        // Count pending requests for an approver
        @Query("SELECT COUNT(lr) FROM LeaveRequest lr WHERE lr.approver.id = :approverId AND lr.status = 'PENDING'")
        Long countPendingByApproverId(@Param("approverId") Long approverId);

        // Find pending requests that need approval by a user (based on role)
        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.approver.id = :approverId AND lr.status = 'PENDING' ORDER BY lr.createdAt DESC")
        List<LeaveRequest> findPendingRequestsForApprover(@Param("approverId") Long approverId);

        // Find approved leaves active on a specific date
        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.status = 'APPROVED' " +
                        "AND :targetDate BETWEEN lr.startDate AND lr.endDate")
        List<LeaveRequest> findApprovedLeavesOnDate(@Param("targetDate") LocalDate targetDate);
}
