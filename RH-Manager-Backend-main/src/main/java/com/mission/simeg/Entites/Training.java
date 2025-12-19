package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity representing a training course
 */
@Entity
@Table(name = "training")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Training {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Training title */
    @Column(nullable = false)
    private String title;

    /** Training description */
    @Column(length = 2000)
    private String description;

    /** Training instructor/trainer */
    private String instructor;

    /** Training duration in hours */
    private Integer durationHours;

    /** Maximum number of participants */
    private Integer maxParticipants;

    /** Training category/type */
    private String category;

    /** Start date */
    @Column(nullable = false)
    private LocalDate startDate;

    /** End date */
    @Column(nullable = false)
    private LocalDate endDate;

    /** Training status */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TrainingStatus status = TrainingStatus.UPCOMING;

    /** Created by (HR/Admin) */
    @ManyToOne
    @JoinColumn(name = "created_by_id")
    @JsonIgnoreProperties({ "equipes", "projets", "groupes" })
    private Utilisateur createdBy;

    /** Created at timestamp */
    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    /** List of enrollments */
    @OneToMany(mappedBy = "training", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("training")
    @Builder.Default
    private List<TrainingEnrollment> enrollments = new ArrayList<>();

    /** Get current enrollment count */
    public int getCurrentEnrollmentCount() {
        if (enrollments == null)
            return 0;
        return (int) enrollments.stream()
                .filter(e -> e.getStatus() == EnrollmentStatus.ENROLLED ||
                        e.getStatus() == EnrollmentStatus.IN_PROGRESS)
                .count();
    }

    /** Check if training is full */
    public boolean isFull() {
        return maxParticipants != null && getCurrentEnrollmentCount() >= maxParticipants;
    }

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getInstructor() {
        return instructor;
    }

    public void setInstructor(String instructor) {
        this.instructor = instructor;
    }

    public Integer getDurationHours() {
        return durationHours;
    }

    public void setDurationHours(Integer durationHours) {
        this.durationHours = durationHours;
    }

    public Integer getMaxParticipants() {
        return maxParticipants;
    }

    public void setMaxParticipants(Integer maxParticipants) {
        this.maxParticipants = maxParticipants;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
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

    public TrainingStatus getStatus() {
        return status;
    }

    public void setStatus(TrainingStatus status) {
        this.status = status;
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

    public List<TrainingEnrollment> getEnrollments() {
        return enrollments;
    }

    public void setEnrollments(List<TrainingEnrollment> enrollments) {
        this.enrollments = enrollments;
    }
}
