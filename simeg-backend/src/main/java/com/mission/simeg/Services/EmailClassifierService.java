package com.mission.simeg.Services;

import com.mission.simeg.Entites.AutomationEmailType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * EmailClassifierService — Sprint 1 classification engine for AutoSOCUser.
 *
 * Strategy:
 * 1. Apply regex patterns on subject + body to match known types.
 * 2. If no regex matches, call Groq AI (Llama 3.3) already configured in the project.
 * 3. Extract: ticketId (e.g. GIS-238478), systemName, severity.
 */
@Service
@Slf4j
public class EmailClassifierService {

    @Value("${ai.api.url}")
    private String aiApiUrl;

    @Value("${ai.api.key}")
    private String aiApiKey;

    @Value("${ai.model:llama-3.3-70b-versatile}")
    private String aiModel;

    private final RestTemplate restTemplate = new RestTemplate();

    // =====================================================================
    //  REGEX PATTERNS for type classification
    // =====================================================================

    private static final Pattern TRIGGERED_PATTERN = Pattern.compile(
        "triggered|a new ticket has been raised|new alert|alarm activated",
        Pattern.CASE_INSENSITIVE
    );

    private static final Pattern RECOVERED_PATTERN = Pattern.compile(
        "recovered|back to normal|has been resolved|incident resolved|recovery|resolv",
        Pattern.CASE_INSENSITIVE
    );

    private static final Pattern ON_PREM_PATTERN = Pattern.compile(
        "on.?prem|onprem|domain controller|azure ad connect|dc alert|active directory",
        Pattern.CASE_INSENSITIVE
    );

    private static final Pattern MUTED_PATTERN = Pattern.compile(
        "muted|mute|silenced|suppressed|acknowledged",
        Pattern.CASE_INSENSITIVE
    );

    private static final Pattern DAILY_RECAP_PATTERN = Pattern.compile(
        "daily recap|daily report|daily summary|weekly recap|digest",
        Pattern.CASE_INSENSITIVE
    );

    /** Extracts ticket ID like GIS-238478, INC-12345, CHG-9999 */
    private static final Pattern TICKET_ID_PATTERN = Pattern.compile(
        "\\b([A-Z]{2,6}-\\d{3,10})\\b"
    );

    /** Extracts system name from known patterns in subject */
    private static final Pattern SYSTEM_NAME_PATTERN = Pattern.compile(
        "\\b(STT-[A-Z0-9]+|PROD\\d+|ALLIANZ[\\w-]*|COLLINE[\\w-]*|DB[\\w-]*|[A-Z]{2,}-PROD[A-Z0-9-]*)\\b"
    );

    /** Severity keywords */
    private static final Pattern CRITICAL_PATTERN = Pattern.compile(
        "critical|down|unreachable|unavailable", Pattern.CASE_INSENSITIVE);
    private static final Pattern HIGH_PATTERN = Pattern.compile(
        "high|error|failed|failure", Pattern.CASE_INSENSITIVE);
    private static final Pattern MEDIUM_PATTERN = Pattern.compile(
        "warning|warn|degraded", Pattern.CASE_INSENSITIVE);

    // =====================================================================
    //  PUBLIC API
    // =====================================================================

    /**
     * Classify the email type from subject and body.
     * Uses regex first, falls back to Groq AI.
     */
    public AutomationEmailType classifyType(String subject, String body) {
        String combined = (subject != null ? subject : "") + " " + (body != null ? body : "");

        if (RECOVERED_PATTERN.matcher(combined).find()) return AutomationEmailType.RECOVERED;
        if (TRIGGERED_PATTERN.matcher(combined).find()) return AutomationEmailType.TRIGGERED;
        if (ON_PREM_PATTERN.matcher(combined).find())   return AutomationEmailType.ON_PREM;
        if (MUTED_PATTERN.matcher(combined).find())     return AutomationEmailType.MUTED;
        if (DAILY_RECAP_PATTERN.matcher(combined).find()) return AutomationEmailType.DAILY_RECAP;

        // Fallback: ask Groq AI
        return classifyWithAI(subject, body);
    }

    /**
     * Extract ticket ID (e.g., "GIS-238478") from subject or body.
     * Returns first match found, or null.
     */
    public String extractTicketId(String subject, String body) {
        String combined = (subject != null ? subject : "") + " " + (body != null ? body : "");
        Matcher m = TICKET_ID_PATTERN.matcher(combined);
        return m.find() ? m.group(1) : null;
    }

    /**
     * Extract system/service name (e.g., "STT-PROD4") from subject.
     * Returns first match, or null.
     */
    public String extractSystemName(String subject) {
        if (subject == null) return null;
        Matcher m = SYSTEM_NAME_PATTERN.matcher(subject);
        return m.find() ? m.group(1) : null;
    }

    /**
     * Extract severity level from subject + body text.
     */
    public String extractSeverity(String subject, String body) {
        String combined = (subject != null ? subject : "") + " " + (body != null ? body : "");
        if (CRITICAL_PATTERN.matcher(combined).find()) return "CRITICAL";
        if (HIGH_PATTERN.matcher(combined).find())     return "HIGH";
        if (MEDIUM_PATTERN.matcher(combined).find())   return "MEDIUM";
        return "UNKNOWN";
    }

    // =====================================================================
    //  PRIVATE: Groq AI classification
    // =====================================================================

    /**
     * Calls the Groq API (already configured in application.properties)
     * to classify the email when regex patterns don't match.
     */
    @SuppressWarnings("unchecked")
    private AutomationEmailType classifyWithAI(String subject, String body) {
        try {
            String prompt = String.format("""
                You are an IT operations email classifier. Classify the following email into exactly one of these categories:
                TRIGGERED, RECOVERED, ON_PREM, MUTED, DAILY_RECAP, UNKNOWN

                Definitions:
                - TRIGGERED: A new alert/incident has been raised for a system
                - RECOVERED: A previous incident is resolved or system is back to normal
                - ON_PREM: Related to on-premises infrastructure (Domain Controller, AD, etc.)
                - MUTED: An alert has been silenced or muted
                - DAILY_RECAP: A daily/weekly summary or digest email
                - UNKNOWN: Cannot determine from context

                Email Subject: %s
                Email Body (first 500 chars): %s

                Respond with ONLY the category name, nothing else.
                """, subject, body != null ? body.substring(0, Math.min(body.length(), 500)) : "");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(aiApiKey);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", aiModel);
            requestBody.put("temperature", 0);
            requestBody.put("max_tokens", 20);
            requestBody.put("messages", List.of(
                Map.of("role", "user", "content", prompt)
            ));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(aiApiUrl, request, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    String content = ((String) message.get("content")).trim().toUpperCase();
                    log.info("[AutoSOCUser] AI classified email '{}' as: {}", subject, content);
                    try {
                        return AutomationEmailType.valueOf(content);
                    } catch (IllegalArgumentException ex) {
                        log.warn("[AutoSOCUser] AI returned unknown type: '{}'. Defaulting to AI_CLASSIFIED", content);
                        return AutomationEmailType.AI_CLASSIFIED;
                    }
                }
            }
        } catch (Exception e) {
            log.error("[AutoSOCUser] AI classification error: {}", e.getMessage());
        }
        return AutomationEmailType.UNKNOWN;
    }

    /**
     * Returns a colored badge string for frontend display.
     * Example: "🔴 TRIGGERED"
     */
    public String getBadge(AutomationEmailType type) {
        if (type == null) return "❓ UNKNOWN";
        return switch (type) {
            case TRIGGERED    -> "🔴 TRIGGERED";
            case RECOVERED    -> "🟢 RECOVERED";
            case ON_PREM      -> "🟠 ON_PREM";
            case MUTED        -> "🔇 MUTED";
            case DAILY_RECAP  -> "📋 DAILY_RECAP";
            case AI_CLASSIFIED -> "🤖 AI_CLASSIFIED";
            case UNKNOWN      -> "❓ UNKNOWN";
        };
    }
}
