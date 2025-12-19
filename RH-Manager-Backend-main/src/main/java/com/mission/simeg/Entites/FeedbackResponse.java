package com.mission.simeg.Entites;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Entity representing an individual feedback response in a 360-degree feedback
 * cycle
 */
@Entity
@Table(name = "feedback_response")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The 360 feedback cycle this response belongs to
     */
    @ManyToOne
    @JoinColumn(name = "feedback_360_id", nullable = false)
    @JsonIgnoreProperties("responses")
    private Feedback360 feedback360;

    /**
     * Person providing the feedback
     */
    @ManyToOne
    @JoinColumn(name = "respondent_id", nullable = false)
    @JsonIgnoreProperties({ "equipes", "projets", "groupes" })
    private Utilisateur respondent;

    /**
     * Type of respondent (self, peer, manager, subordinate)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RespondentType respondentType;

    /**
     * Ratings for each competency (stored as JSON string)
     * Format: {"Leadership": 4, "Communication": 5, ...}
     */
    @Column(length = 2000)
    private String ratingsJson;

    /**
     * Text feedback on strengths
     */
    @Column(length = 1000)
    private String strengths;

    /**
     * Text feedback on areas for improvement
     */
    @Column(length = 1000)
    private String improvements;

    /**
     * Timestamp when response was submitted
     */
    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime submittedAt = LocalDateTime.now();

    /**
     * Whether this response should be anonymous in the aggregated results
     */
    @Column(nullable = false)
    @Builder.Default
    private Boolean isAnonymous = false;

    /**
     * Helper method to get ratings as a map
     */
    @Transient
    public Map<String, Integer> getRatings() {
        Map<String, Integer> ratings = new HashMap<>();
        if (ratingsJson != null && !ratingsJson.trim().isEmpty()) {
            // Simple JSON parsing (format: "key1:value1,key2:value2")
            String[] pairs = ratingsJson.split(",");
            for (String pair : pairs) {
                String[] keyValue = pair.split(":");
                if (keyValue.length == 2) {
                    try {
                        ratings.put(keyValue[0].trim(), Integer.parseInt(keyValue[1].trim()));
                    } catch (NumberFormatException e) {
                        // Skip invalid entries
                    }
                }
            }
        }
        return ratings;
    }

    /**
     * Helper method to set ratings from a map
     */
    public void setRatings(Map<String, Integer> ratings) {
        if (ratings == null || ratings.isEmpty()) {
            this.ratingsJson = "";
        } else {
            StringBuilder sb = new StringBuilder();
            for (Map.Entry<String, Integer> entry : ratings.entrySet()) {
                if (sb.length() > 0) {
                    sb.append(",");
                }
                sb.append(entry.getKey()).append(":").append(entry.getValue());
            }
            this.ratingsJson = sb.toString();
        }

    }

    // Manual Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Feedback360 getFeedback360() {
        return feedback360;
    }

    public void setFeedback360(Feedback360 feedback360) {
        this.feedback360 = feedback360;
    }

    public Utilisateur getRespondent() {
        return respondent;
    }

    public void setRespondent(Utilisateur respondent) {
        this.respondent = respondent;
    }

    public RespondentType getRespondentType() {
        return respondentType;
    }

    public void setRespondentType(RespondentType respondentType) {
        this.respondentType = respondentType;
    }

    public String getRatingsJson() {
        return ratingsJson;
    }

    public void setRatingsJson(String ratingsJson) {
        this.ratingsJson = ratingsJson;
    }

    public String getStrengths() {
        return strengths;
    }

    public void setStrengths(String strengths) {
        this.strengths = strengths;
    }

    public String getImprovements() {
        return improvements;
    }

    public void setImprovements(String improvements) {
        this.improvements = improvements;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public Boolean getIsAnonymous() {
        return isAnonymous;
    }

    public void setIsAnonymous(Boolean isAnonymous) {
        this.isAnonymous = isAnonymous;
    }
}
