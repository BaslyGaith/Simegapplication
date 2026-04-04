package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.LeaveRequestStatus;
import com.mission.simeg.Entites.Enum.LeaveType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "leave_requests")
public class LeaveRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "requester_id", nullable = false)
    private Utilisateur requester;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "approver_id")
    private Utilisateur approver;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeaveType leaveType;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(length = 1000)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private LeaveRequestStatus status = LeaveRequestStatus.PENDING;

    @Column(length = 500)
    private String rejectionReason;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime approvalDate;

    @Column(length = 500)
    private String attachmentPath;

    // Half-day options: MORNING, AFTERNOON
    @Column(length = 20)
    @Builder.Default
    private String startHalfDay = "MORNING"; // Default start at beginning of day

    @Column(length = 20)
    @Builder.Default
    private String endHalfDay = "AFTERNOON"; // Default end at end of day

    // Work hours: 8:30 to 18:00 (9.5 hours per day)
    @Column(nullable = false)
    @Builder.Default
    private Integer hoursPerDay = 9;

    // Calculated field for total days requested (supports half days)
    public double getTotalDays() {
        if (startDate == null || endDate == null)
            return 0;

        // Handle null values for legacy records (before half-day feature)
        // Treat null as full-day defaults: MORNING for start, AFTERNOON for end
        String effectiveStartHalfDay = (startHalfDay != null) ? startHalfDay : "MORNING";
        String effectiveEndHalfDay = (endHalfDay != null) ? endHalfDay : "AFTERNOON";

        long daysBetween = endDate.toEpochDay() - startDate.toEpochDay();
        double total = daysBetween + 1.0;

        if (daysBetween == 0) {
            // Same day logic
            if (effectiveStartHalfDay.equals(effectiveEndHalfDay)) {
                // e.g. Start MORNING, End MORNING = 0.5
                // e.g. Start AFTERNOON, End AFTERNOON = 0.5
                return 0.5;
            }
            // Start MORNING, End AFTERNOON = 1.0
            // Start AFTERNOON, End MORNING = Invalid/0 (-0.5 -0.5 = 0)
            if ("AFTERNOON".equals(effectiveStartHalfDay) && "MORNING".equals(effectiveEndHalfDay)) {
                return 0.0; // Invalid range
            }
            return 1.0;
        }

        // Multi-day logic
        // If start is AFTERNOON, we missed the morning -> -0.5
        if ("AFTERNOON".equals(effectiveStartHalfDay)) {
            total -= 0.5;
        }

        // If end is MORNING, we missed the afternoon -> -0.5
        // (i.e. leave ends at 13:00)
        if ("MORNING".equals(effectiveEndHalfDay)) {
            total -= 0.5;
        }

        return Math.max(0, total);
    }

    // Calculated field for total hours requested
    public int getTotalHours() {
        return (int) (getTotalDays() * hoursPerDay);
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = LeaveRequestStatus.PENDING;
        }
    }

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Utilisateur getRequester() {
        return requester;
    }

    public void setRequester(Utilisateur requester) {
        this.requester = requester;
    }

    public Utilisateur getApprover() {
        return approver;
    }

    public void setApprover(Utilisateur approver) {
        this.approver = approver;
    }

    public LeaveType getLeaveType() {
        return leaveType;
    }

    public void setLeaveType(LeaveType leaveType) {
        this.leaveType = leaveType;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public LeaveRequestStatus getStatus() {
        return status;
    }

    public void setStatus(LeaveRequestStatus status) {
        this.status = status;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getApprovalDate() {
        return approvalDate;
    }

    public void setApprovalDate(LocalDateTime approvalDate) {
        this.approvalDate = approvalDate;
    }

    public Integer getHoursPerDay() {
        return hoursPerDay;
    }

    public void setHoursPerDay(Integer hoursPerDay) {
        this.hoursPerDay = hoursPerDay;
    }

    public String getStartHalfDay() {
        return startHalfDay;
    }

    public void setStartHalfDay(String startHalfDay) {
        this.startHalfDay = startHalfDay;
    }

    public String getEndHalfDay() {
        return endHalfDay;
    }

    public void setEndHalfDay(String endHalfDay) {
        this.endHalfDay = endHalfDay;
    }

    public String getAttachmentPath() {
        return attachmentPath;
    }

    public void setAttachmentPath(String attachmentPath) {
        this.attachmentPath = attachmentPath;
    }
}
