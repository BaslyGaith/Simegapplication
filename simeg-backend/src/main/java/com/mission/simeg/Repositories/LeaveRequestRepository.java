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

        // Find all requests for an approver (history)
        List<LeaveRequest> findByApproverId(Long approverId);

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

        @Query("SELECT lr FROM LeaveRequest lr WHERE " +
                        "(lr.requester.id IN (SELECT u.id FROM Utilisateur u JOIN u.equipes e WHERE e.chef.id = :managerId OR e.director.id = :managerId) "
                        +
                        "OR lr.requester.supervisor.id = :managerId) "
                        +
                        "AND ((MONTH(lr.startDate) = :month AND YEAR(lr.startDate) = :year) " +
                        "OR (MONTH(lr.endDate) = :month AND YEAR(lr.endDate) = :year) " +
                        "OR (lr.startDate < :startOfMonth AND lr.endDate > :endOfMonth))")
        List<LeaveRequest> findTeamLeavesForMonth(@Param("managerId") Long managerId,
                        @Param("month") int month,
                        @Param("year") int year,
                        @Param("startOfMonth") LocalDate startOfMonth,
                        @Param("endOfMonth") LocalDate endOfMonth);

        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.id <> :userId " +
                        "AND (lr.status = 'APPROVED' OR lr.status = 'PENDING') " +
                        "AND (" +
                        "     lr.requester.id IN (SELECT m.id FROM Utilisateur u JOIN u.equipes eq JOIN eq.membres m WHERE u.id = :userId) "
                        +
                        "     OR lr.requester.id IN (SELECT eq.chef.id FROM Utilisateur u JOIN u.equipes eq WHERE u.id = :userId) "
                        +
                        "     OR lr.requester.id IN (SELECT eq.director.id FROM Utilisateur u JOIN u.equipes eq WHERE u.id = :userId) "
                        +
                        "     OR lr.requester.supervisor.id = (SELECT u.supervisor.id FROM Utilisateur u WHERE u.id = :userId AND u.supervisor IS NOT NULL) "
                        +
                        "     OR lr.requester.id = (SELECT u.supervisor.id FROM Utilisateur u WHERE u.id = :userId) " +
                        ") " +
                        "AND ((lr.startDate <= :endDate AND lr.endDate >= :startDate))")
        List<LeaveRequest> findTeamOverlappingLeaves(@Param("userId") Long userId,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.id = :userId " +
                        "AND (lr.status = 'APPROVED' OR lr.status = 'PENDING') " +
                        "AND (lr.startDate <= :endDate AND lr.endDate >= :startDate)")
        List<LeaveRequest> findOverlappingLeavesForUser(@Param("userId") Long userId,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);
}
