package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Feedback360;
import com.mission.simeg.Entites.FeedbackResponse;
import com.mission.simeg.Entites.RespondentType;
import com.mission.simeg.Entites.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for FeedbackResponse entity
 */
@Repository
public interface FeedbackResponseRepository extends JpaRepository<FeedbackResponse, Long> {

    /**
     * Find all responses for a specific feedback cycle
     */
    List<FeedbackResponse> findByFeedback360(Feedback360 feedback);

    /**
     * Find all responses by a specific respondent
     */
    List<FeedbackResponse> findByRespondent(Utilisateur respondent);

    /**
     * Count responses by feedback cycle and respondent type
     */
    long countByFeedback360AndRespondentType(Feedback360 feedback, RespondentType type);

    /**
     * Check if a specific user has already submitted feedback for a cycle
     */
    Optional<FeedbackResponse> findByFeedback360AndRespondent(Feedback360 feedback, Utilisateur respondent);

    /**
     * Find all pending feedback requests for a user
     * (where they haven't submitted a response yet)
     */
    @Query("SELECT f FROM Feedback360 f WHERE f.status = 'ACTIVE' " +
            "AND NOT EXISTS (SELECT r FROM FeedbackResponse r WHERE r.feedback360 = f AND r.respondent = :user)")
    List<Feedback360> findPendingFeedbackForUser(@Param("user") Utilisateur user);

    /**
     * Get all responses for a feedback cycle grouped by respondent type
     */
    @Query("SELECT r FROM FeedbackResponse r WHERE r.feedback360 = :feedback ORDER BY r.respondentType, r.submittedAt")
    List<FeedbackResponse> findByFeedback360OrderedByType(@Param("feedback") Feedback360 feedback);
}
