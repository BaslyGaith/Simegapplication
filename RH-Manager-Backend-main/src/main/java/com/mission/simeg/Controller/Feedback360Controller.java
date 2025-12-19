package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Feedback360;
import com.mission.simeg.Entites.FeedbackResponse;
import com.mission.simeg.Entites.FeedbackStatus;
import com.mission.simeg.Services.Feedback360Service;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for 360-degree feedback management
 */
@RestController
@RequestMapping("/api/feedback360")
@RequiredArgsConstructor
@CrossOrigin("*")
public class Feedback360Controller {

    private final Feedback360Service feedback360Service;

    /**
     * Create a new 360 feedback cycle
     */
    @PostMapping
    public ResponseEntity<Feedback360> createFeedback360(@RequestBody Feedback360 feedback360) {
        try {
            Feedback360 created = feedback360Service.createFeedback360(feedback360);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * Get feedback cycle by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Feedback360> getFeedback360ById(@PathVariable Long id) {
        try {
            Feedback360 feedback = feedback360Service.getFeedback360ById(id);
            return ResponseEntity.ok(feedback);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get all feedback cycles for a user (as target)
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<Feedback360>> getAllForUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<Feedback360> feedbacks = feedback360Service.getAllForUser(userId, pageable);
            return ResponseEntity.ok(feedbacks);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get all feedback cycles related to a user
     */
    @GetMapping("/related/{userId}")
    public ResponseEntity<Page<Feedback360>> getAllRelatedToUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<Feedback360> feedbacks = feedback360Service.getAllRelatedToUser(userId, pageable);
            return ResponseEntity.ok(feedbacks);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Update feedback cycle status
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<Feedback360> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        try {
            FeedbackStatus feedbackStatus = FeedbackStatus.valueOf(status.toUpperCase());
            Feedback360 updated = feedback360Service.updateStatus(id, feedbackStatus);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Submit a feedback response
     */
    @PostMapping("/{id}/respond")
    public ResponseEntity<FeedbackResponse> submitResponse(@RequestBody FeedbackResponse response) {
        try {
            FeedbackResponse submitted = feedback360Service.submitResponse(response);
            return ResponseEntity.status(HttpStatus.CREATED).body(submitted);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * Get all responses for a feedback cycle
     */
    @GetMapping("/{id}/responses")
    public ResponseEntity<List<FeedbackResponse>> getResponses(@PathVariable Long id) {
        try {
            List<FeedbackResponse> responses = feedback360Service.getResponsesForFeedback(id);
            return ResponseEntity.ok(responses);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get pending feedback requests for a user
     */
    @GetMapping("/pending/{userId}")
    public ResponseEntity<List<Feedback360>> getPendingFeedback(@PathVariable Long userId) {
        try {
            List<Feedback360> pending = feedback360Service.getPendingFeedbackForUser(userId);
            return ResponseEntity.ok(pending);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get aggregated results for a feedback cycle
     */
    @GetMapping("/{id}/results")
    public ResponseEntity<Map<String, Map<String, Double>>> getAggregatedResults(@PathVariable Long id) {
        try {
            Map<String, Map<String, Double>> results = feedback360Service.getAggregatedResults(id);
            return ResponseEntity.ok(results);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Close a feedback cycle
     */
    @PatchMapping("/{id}/close")
    public ResponseEntity<Feedback360> closeFeedback360(@PathVariable Long id) {
        try {
            Feedback360 closed = feedback360Service.closeFeedback360(id);
            return ResponseEntity.ok(closed);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Check if user has submitted response
     */
    @GetMapping("/{feedbackId}/has-responded/{userId}")
    public ResponseEntity<Boolean> hasUserResponded(
            @PathVariable Long feedbackId,
            @PathVariable Long userId) {
        try {
            boolean hasResponded = feedback360Service.hasUserSubmittedResponse(feedbackId, userId);
            return ResponseEntity.ok(hasResponded);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get all feedback cycles by status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Feedback360>> getFeedbackByStatus(@PathVariable String status) {
        try {
            FeedbackStatus feedbackStatus = FeedbackStatus.valueOf(status.toUpperCase());
            List<Feedback360> feedbacks = feedback360Service.getFeedbackByStatus(feedbackStatus);
            return ResponseEntity.ok(feedbacks);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
