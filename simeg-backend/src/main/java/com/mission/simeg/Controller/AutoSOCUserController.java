package com.mission.simeg.Controller;

import com.mission.simeg.DTO.AutomationEmailDTO;
import com.mission.simeg.Entites.AutomationEmail;
import com.mission.simeg.Entites.AutomationEmailType;
import com.mission.simeg.Repositories.AutomationEmailRepository;
import com.mission.simeg.Services.AutoSOCUserService;
import com.mission.simeg.Services.EmailClassifierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * AutoSOCUserController — REST API for the AutoSOCUser agent.
 *
 * Base path: /api/v1/autosoc
 *
 * Endpoints:
 *   GET  /emails          → Paginated email list (with optional type filter & search)
 *   GET  /emails/{id}     → Single email detail
 *   GET  /emails/stats    → Count per email type
 *   POST /poll            → Manually trigger a poll cycle
 */
@RestController
@RequestMapping("/v1/autosoc")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class AutoSOCUserController {

    private final AutomationEmailRepository emailRepository;
    private final AutoSOCUserService autoSOCUserService;
    private final EmailClassifierService classifierService;

    // =====================================================================
    //  GET /v1/autosoc/emails  — Paginated list with optional filters
    // =====================================================================

    /**
     * Returns a paginated list of all automation emails.
     *
     * Query params:
     *   page     (default 0)
     *   size     (default 20)
     *   type     (optional: TRIGGERED, RECOVERED, ON_PREM, MUTED, DAILY_RECAP, etc.)
     *   keyword  (optional: search in subject or system name)
     */
    @GetMapping("/emails")
    public ResponseEntity<Map<String, Object>> getEmails(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false)    String type,
            @RequestParam(required = false)    String keyword) {

        Pageable pageable = PageRequest.of(page, size);
        Page<AutomationEmail> emailPage;

        if (keyword != null && !keyword.isBlank()) {
            emailPage = emailRepository.searchByKeyword(keyword, pageable);
        } else if (type != null && !type.isBlank()) {
            try {
                AutomationEmailType emailType = AutomationEmailType.valueOf(type.toUpperCase());
                emailPage = emailRepository.findByEmailType(emailType, pageable);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid type: " + type));
            }
        } else {
            emailPage = emailRepository.findAllByOrderByReceivedAtDesc(pageable);
        }

        List<AutomationEmailDTO> dtos = emailPage.getContent()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("emails", dtos);
        response.put("totalElements", emailPage.getTotalElements());
        response.put("totalPages", emailPage.getTotalPages());
        response.put("currentPage", emailPage.getNumber());
        response.put("pageSize", emailPage.getSize());

        return ResponseEntity.ok(response);
    }

    // =====================================================================
    //  GET /v1/autosoc/emails/{id}  — Single email detail
    // =====================================================================

    @GetMapping("/emails/{id}")
    public ResponseEntity<AutomationEmailDTO> getEmailById(@PathVariable Long id) {
        return emailRepository.findById(id)
                .map(email -> ResponseEntity.ok(toDTO(email)))
                .orElse(ResponseEntity.notFound().build());
    }

    // =====================================================================
    //  GET /v1/autosoc/emails/stats  — Count per type
    // =====================================================================

    /**
     * Returns count of emails per AutomationEmailType.
     * Example response:
     * {
     *   "TRIGGERED": 42,
     *   "RECOVERED": 38,
     *   "ON_PREM": 5,
     *   ...
     *   "total": 100
     * }
     */
    @GetMapping("/emails/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        long total = emailRepository.count();

        for (AutomationEmailType type : AutomationEmailType.values()) {
            long count = emailRepository.findByEmailType(type, PageRequest.of(0, 1))
                    .getTotalElements();
            stats.put(type.name(), count);
        }
        stats.put("total", total);
        return ResponseEntity.ok(stats);
    }

    // =====================================================================
    //  POST /v1/autosoc/poll  — Manual trigger
    // =====================================================================

    /**
     * Manually triggers an email poll cycle.
     * Useful for testing and for the frontend "Refresh" button.
     */
    @PostMapping("/poll")
    public ResponseEntity<Map<String, Object>> triggerPoll() {
        log.info("[AutoSOCUser] Manual poll triggered via REST API.");
        try {
            int newEmails = autoSOCUserService.pollAndProcess();
            return ResponseEntity.ok(Map.of(
                    "status", "success",
                    "newEmailsFound", newEmails,
                    "message", newEmails + " new email(s) extracted and classified."
            ));
        } catch (Exception e) {
            log.error("[AutoSOCUser] Manual poll error: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    "status", "error",
                    "message", e.getMessage()
            ));
        }
    }

    // =====================================================================
    //  POST /v1/autosoc/seed-samples  — Populate mock data
    // =====================================================================

    /**
     * Seeds realistic alert emails (TRIGGERED, RECOVERED, ON_PREM, MUTED)
     * matching the Outlook Automations folder for immediate testing.
     */
    @PostMapping("/seed-samples")
    public ResponseEntity<Map<String, Object>> seedSamples() {
        int seeded = autoSOCUserService.seedSampleData();
        return ResponseEntity.ok(Map.of(
                "status", "success",
                "seededCount", seeded,
                "message", seeded + " sample alerts seeded successfully."
        ));
    }

    // =====================================================================
    //  Private: Entity → DTO mapping
    // =====================================================================

    private AutomationEmailDTO toDTO(AutomationEmail email) {
        return AutomationEmailDTO.builder()
                .id(email.getId())
                .outlookMessageId(email.getOutlookMessageId())
                .subject(email.getSubject())
                .sender(email.getSender())
                .receivedAt(email.getReceivedAt())
                .bodyPreview(email.getBodyPreview())
                .emailType(email.getEmailType())
                .emailTypeBadge(classifierService.getBadge(email.getEmailType()))
                .ticketId(email.getTicketId())
                .systemName(email.getSystemName())
                .severity(email.getSeverity())
                .createdAt(email.getCreatedAt())
                .build();
    }
}
