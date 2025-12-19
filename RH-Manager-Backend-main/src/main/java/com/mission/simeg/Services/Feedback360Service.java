package com.mission.simeg.Services;

import com.mission.simeg.Entites.Feedback360;
import com.mission.simeg.Entites.FeedbackResponse;
import com.mission.simeg.Entites.FeedbackStatus;
import com.mission.simeg.Entites.RespondentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

/**
 * Service interface for managing 360-degree feedback cycles
 */
public interface Feedback360Service {

    /**
     * Create a new 360 feedback cycle
     */
    Feedback360 createFeedback360(Feedback360 feedback360);

    /**
     * Get feedback cycle by ID
     */
    Feedback360 getFeedback360ById(Long id);

    /**
     * Get all feedback cycles for a user (as target)
     */
    Page<Feedback360> getAllForUser(Long userId, Pageable pageable);

    /**
     * Get all feedback cycles related to a user (as target or creator)
     */
    Page<Feedback360> getAllRelatedToUser(Long userId, Pageable pageable);

    /**
     * Update feedback cycle status
     */
    Feedback360 updateStatus(Long feedbackId, FeedbackStatus status);

    /**
     * Submit a feedback response
     */
    FeedbackResponse submitResponse(FeedbackResponse response);

    /**
     * Get all responses for a feedback cycle
     */
    List<FeedbackResponse> getResponsesForFeedback(Long feedbackId);

    /**
     * Get pending feedback requests for a user
     */
    List<Feedback360> getPendingFeedbackForUser(Long userId);

    /**
     * Get aggregated results for a feedback cycle
     * Returns average ratings for each competency
     */
    Map<String, Map<String, Double>> getAggregatedResults(Long feedbackId);

    /**
     * Close a feedback cycle
     */
    Feedback360 closeFeedback360(Long id);

    /**
     * Check if user has already submitted response for a feedback cycle
     */
    boolean hasUserSubmittedResponse(Long feedbackId, Long userId);

    /**
     * Get all feedback cycles by status
     */
    List<Feedback360> getFeedbackByStatus(FeedbackStatus status);
}
