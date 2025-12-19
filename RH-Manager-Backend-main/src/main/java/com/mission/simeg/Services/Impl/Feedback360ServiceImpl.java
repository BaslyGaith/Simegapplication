package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.*;
import com.mission.simeg.Repositories.Feedback360Repository;
import com.mission.simeg.Repositories.FeedbackResponseRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.Feedback360Service;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service implementation for managing 360-degree feedback cycles
 */
@Service
@RequiredArgsConstructor
@Transactional
public class Feedback360ServiceImpl implements Feedback360Service {

    private final Feedback360Repository feedback360Repository;
    private final FeedbackResponseRepository feedbackResponseRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public Feedback360 createFeedback360(Feedback360 feedback360) {
        // Ensure createdAt is set
        if (feedback360.getCreatedAt() == null) {
            feedback360.setCreatedAt(LocalDateTime.now());
        }

        // Set initial status if not provided
        if (feedback360.getStatus() == null) {
            feedback360.setStatus(FeedbackStatus.DRAFT);
        }

        return feedback360Repository.save(feedback360);
    }

    @Override
    @Transactional(readOnly = true)
    public Feedback360 getFeedback360ById(Long id) {
        return feedback360Repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback360 not found with id: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Feedback360> getAllForUser(Long userId, Pageable pageable) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return feedback360Repository.findByTargetUser(user, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Feedback360> getAllRelatedToUser(Long userId, Pageable pageable) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return feedback360Repository.findAllRelatedToUser(user, pageable);
    }

    @Override
    public Feedback360 updateStatus(Long feedbackId, FeedbackStatus status) {
        Feedback360 feedback = getFeedback360ById(feedbackId);
        feedback.setStatus(status);

        // Set closedAt timestamp when closing
        if (status == FeedbackStatus.CLOSED && feedback.getClosedAt() == null) {
            feedback.setClosedAt(LocalDateTime.now());
        }

        return feedback360Repository.save(feedback);
    }

    @Override
    public FeedbackResponse submitResponse(FeedbackResponse response) {
        // Validate that feedback cycle exists and is active
        Feedback360 feedback = getFeedback360ById(response.getFeedback360().getId());

        if (feedback.getStatus() != FeedbackStatus.ACTIVE) {
            throw new RuntimeException("Cannot submit response: Feedback cycle is not active");
        }

        // Check if user has already submitted
        Optional<FeedbackResponse> existing = feedbackResponseRepository
                .findByFeedback360AndRespondent(feedback, response.getRespondent());

        if (existing.isPresent()) {
            throw new RuntimeException("User has already submitted feedback for this cycle");
        }

        // Set submission timestamp
        if (response.getSubmittedAt() == null) {
            response.setSubmittedAt(LocalDateTime.now());
        }

        return feedbackResponseRepository.save(response);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FeedbackResponse> getResponsesForFeedback(Long feedbackId) {
        Feedback360 feedback = getFeedback360ById(feedbackId);
        return feedbackResponseRepository.findByFeedback360OrderedByType(feedback);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Feedback360> getPendingFeedbackForUser(Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return feedbackResponseRepository.findPendingFeedbackForUser(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Map<String, Double>> getAggregatedResults(Long feedbackId) {
        Feedback360 feedback = getFeedback360ById(feedbackId);
        List<FeedbackResponse> responses = feedbackResponseRepository.findByFeedback360(feedback);

        Map<String, Map<String, Double>> results = new HashMap<>();

        // Group responses by respondent type
        Map<RespondentType, List<FeedbackResponse>> byType = responses.stream()
                .collect(Collectors.groupingBy(FeedbackResponse::getRespondentType));

        for (Map.Entry<RespondentType, List<FeedbackResponse>> entry : byType.entrySet()) {
            String typeName = entry.getKey().name();
            List<FeedbackResponse> typeResponses = entry.getValue();

            // Calculate average ratings for each competency
            Map<String, List<Integer>> competencyRatings = new HashMap<>();

            for (FeedbackResponse response : typeResponses) {
                Map<String, Integer> ratings = response.getRatings();
                for (Map.Entry<String, Integer> rating : ratings.entrySet()) {
                    competencyRatings
                            .computeIfAbsent(rating.getKey(), k -> new ArrayList<>())
                            .add(rating.getValue());
                }
            }

            // Calculate averages
            Map<String, Double> averages = new HashMap<>();
            for (Map.Entry<String, List<Integer>> comp : competencyRatings.entrySet()) {
                double avg = comp.getValue().stream()
                        .mapToInt(Integer::intValue)
                        .average()
                        .orElse(0.0);
                averages.put(comp.getKey(), avg);
            }

            results.put(typeName, averages);
        }

        return results;
    }

    @Override
    public Feedback360 closeFeedback360(Long id) {
        return updateStatus(id, FeedbackStatus.CLOSED);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasUserSubmittedResponse(Long feedbackId, Long userId) {
        Feedback360 feedback = getFeedback360ById(feedbackId);
        Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        return feedbackResponseRepository
                .findByFeedback360AndRespondent(feedback, user)
                .isPresent();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Feedback360> getFeedbackByStatus(FeedbackStatus status) {
        return feedback360Repository.findByStatus(status);
    }
}
