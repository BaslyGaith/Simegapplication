package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity representing a 360-degree feedback cycle for an employee
 */
@Entity
@Table(name = "feedback_360")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Feedback360 {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Employee who is the subject of this feedback cycle
     */
    @ManyToOne
    @JoinColumn(name = "target_user_id", nullable = false)
    @JsonIgnoreProperties({ "equipes", "projets", "groupes" })
    private Utilisateur targetUser;

    /**
     * Identifier for this review cycle (e.g., "Q1-2024", "Annual-2024")
     */
    @Column(nullable = false)
    private String reviewCycle;

    /**
     * Current status of the feedback cycle
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private FeedbackStatus status = FeedbackStatus.DRAFT;

    /**
     * Deadline for submitting feedback responses
     */
    @Column(nullable = false)
    private LocalDate dueDate;

    /**
     * Competencies/skills being evaluated (stored as comma-separated string)
     */
    @Column(length = 1000)
    private String competencies;

    /**
     * HR or Manager who created this feedback cycle
     */
    @ManyToOne
    @JoinColumn(name = "created_by_id", nullable = false)
    @JsonIgnoreProperties({ "equipes", "projets", "groupes" })
    private Utilisateur createdBy;

    /**
     * Timestamp when this feedback cycle was created
     */
    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Timestamp when this feedback cycle was closed
     */
    private LocalDateTime closedAt;

    /**
     * List of all responses received for this feedback cycle
     */
    @OneToMany(mappedBy = "feedback360", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("feedback360")
    @Builder.Default
    private List<FeedbackResponse> responses = new ArrayList<>();

    /**
     * Helper method to get competencies as a list
     */
    public List<String> getCompetenciesList() {
        if (competencies == null || competencies.trim().isEmpty()) {
            return new ArrayList<>();
        }
        return List.of(competencies.split(","));
    }

    /**
     * Helper method to set competencies from a list
     */
    public void setCompetenciesList(List<String> competenciesList) {
        if (competenciesList == null || competenciesList.isEmpty()) {
            this.competencies = "";
        } else {
            this.competencies = String.join(",", competenciesList);
        }

    }

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Utilisateur getTargetUser() {
        return targetUser;
    }

    public void setTargetUser(Utilisateur targetUser) {
        this.targetUser = targetUser;
    }

    public String getReviewCycle() {
        return reviewCycle;
    }

    public void setReviewCycle(String reviewCycle) {
        this.reviewCycle = reviewCycle;
    }

    public FeedbackStatus getStatus() {
        return status;
    }

    public void setStatus(FeedbackStatus status) {
        this.status = status;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public String getCompetencies() {
        return competencies;
    }

    public void setCompetencies(String competencies) {
        this.competencies = competencies;
    }

    public Utilisateur getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Utilisateur createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(LocalDateTime closedAt) {
        this.closedAt = closedAt;
    }

    public List<FeedbackResponse> getResponses() {
        return responses;
    }

    public void setResponses(List<FeedbackResponse> responses) {
        this.responses = responses;
    }
}
