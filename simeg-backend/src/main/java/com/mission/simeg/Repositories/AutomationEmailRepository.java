package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.AutomationEmail;
import com.mission.simeg.Entites.AutomationEmailType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * AutomationEmailRepository — Spring Data JPA repository for AutoSOCUser agent emails.
 */
@Repository
public interface AutomationEmailRepository extends JpaRepository<AutomationEmail, Long> {

    /** Check existence by Outlook message ID to avoid duplicate inserts */
    boolean existsByOutlookMessageId(String outlookMessageId);

    /** Find by Outlook message ID */
    Optional<AutomationEmail> findByOutlookMessageId(String outlookMessageId);

    /** Filter by email type with pagination */
    Page<AutomationEmail> findByEmailType(AutomationEmailType emailType, Pageable pageable);

    /** Find recent emails since a given date */
    List<AutomationEmail> findByReceivedAtAfterOrderByReceivedAtDesc(LocalDateTime since);

    /** Find by ticket ID */
    List<AutomationEmail> findByTicketIdOrderByReceivedAtDesc(String ticketId);

    /** Count emails grouped by type — used for stats endpoint */
    @Query("SELECT e.emailType AS type, COUNT(e) AS count FROM AutomationEmail e GROUP BY e.emailType")
    List<Map<String, Object>> countByEmailType();

    /** Latest emails ordered by received date */
    Page<AutomationEmail> findAllByOrderByReceivedAtDesc(Pageable pageable);

    /** Search by subject or system name */
    @Query("SELECT e FROM AutomationEmail e WHERE " +
           "LOWER(e.subject) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(e.systemName) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<AutomationEmail> searchByKeyword(String keyword, Pageable pageable);
}
