package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Feedback360;
import com.mission.simeg.Entites.FeedbackStatus;
import com.mission.simeg.Entites.Utilisateur;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for Feedback360 entity
 */
@Repository
public interface Feedback360Repository extends JpaRepository<Feedback360, Long> {

    /**
     * Find all feedback cycles for a specific target user
     */
    Page<Feedback360> findByTargetUser(Utilisateur user, Pageable pageable);

    /**
     * Find all feedback cycles by review cycle name
     */
    List<Feedback360> findByReviewCycle(String reviewCycle);

    /**
     * Find all feedback cycles by status
     */
    List<Feedback360> findByStatus(FeedbackStatus status);

    /**
     * Count feedback cycles by target user and status
     */
    long countByTargetUserAndStatus(Utilisateur user, FeedbackStatus status);

    /**
     * Find all feedback cycles where a user is either target or created by
     */
    @Query("SELECT f FROM Feedback360 f WHERE f.targetUser = :user OR f.createdBy = :user")
    Page<Feedback360> findAllRelatedToUser(@Param("user") Utilisateur user, Pageable pageable);

    /**
     * Find all active feedback cycles (status = ACTIVE and dueDate >= today)
     */
    @Query("SELECT f FROM Feedback360 f WHERE f.status = 'ACTIVE' AND f.dueDate >= CURRENT_DATE")
    List<Feedback360> findActiveFeedbackCycles();
}
