package com.mission.simeg.Services;

import com.microsoft.graph.models.Message;
import com.mission.simeg.Entites.AutomationEmail;
import com.mission.simeg.Entites.AutomationEmailType;
import com.mission.simeg.Repositories.AutomationEmailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * AutoSOCUserService — Core business logic for the AutoSOCUser agent.
 *
 * Orchestrates:
 * 1. Fetching emails from Outlook (via OutlookGraphService)
 * 2. Classifying each email type (via EmailClassifierService) — Sprint 1
 * 3. Persisting new emails (via AutomationEmailRepository)
 * 4. Broadcasting new emails via WebSocket to frontend
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AutoSOCUserService {

    private final OutlookGraphService outlookGraphService;
    private final EmailClassifierService classifierService;
    private final AutomationEmailRepository emailRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Main polling method — called by the scheduler every minute.
     * Fetches emails, classifies, deduplicates, persists, and broadcasts.
     *
     * @return number of new emails saved
     */
    public int pollAndProcess() {
        log.info("[AutoSOCUser] Starting email poll cycle...");
        int newCount = 0;

        List<Message> messages = outlookGraphService.fetchEmailsFromAutomationsFolder(50);

        for (Message msg : messages) {
            // Graph SDK v5 uses public fields directly (not getters)
            String messageId = msg.id;

            // Deduplication check — skip already processed emails
            if (emailRepository.existsByOutlookMessageId(messageId)) {
                continue;
            }

            // Extract raw fields from Graph Message object
            String subject     = msg.subject;
            String sender      = (msg.from != null && msg.from.emailAddress != null)
                                   ? msg.from.emailAddress.address : "unknown";
            String bodyPreview = msg.bodyPreview;
            String rawBody     = (msg.body != null) ? msg.body.content : null;

            // Sprint 1: Classify email type using regex + AI fallback
            String combinedText = rawBody != null ? rawBody : bodyPreview;
            AutomationEmailType type     = classifierService.classifyType(subject, combinedText);
            String ticketId              = classifierService.extractTicketId(subject, combinedText);
            String systemName            = classifierService.extractSystemName(subject);
            String severity              = classifierService.extractSeverity(subject, combinedText);

            // Build and persist the entity
            AutomationEmail email = AutomationEmail.builder()
                    .outlookMessageId(messageId)
                    .subject(subject)
                    .sender(sender)
                    .receivedAt(OutlookGraphService.toLocalDateTime(msg.receivedDateTime))
                    .bodyPreview(bodyPreview != null
                            ? bodyPreview.substring(0, Math.min(bodyPreview.length(), 1000))
                            : null)
                    .rawBody(rawBody)
                    .emailType(type)
                    .ticketId(ticketId)
                    .systemName(systemName)
                    .severity(severity)
                    .build();

            AutomationEmail saved = emailRepository.save(email);
            newCount++;
            log.info("[AutoSOCUser] ✅ Saved [id={}] '{}' | Type: {} | Ticket: {} | System: {}",
                     saved.getId(), subject, type, ticketId, systemName);

            // Push real-time update to frontend via WebSocket
            broadcastNewEmail(saved);
        }

        log.info("[AutoSOCUser] Poll complete. {} new email(s) saved.", newCount);
        return newCount;
    }

    /**
     * Seeds realistic sample emails based on real Vermeg SOC alerts.
     * Useful for demonstration and testing when Azure credentials are not yet linked.
     */
    public int seedSampleData() {
        log.info("[AutoSOCUser] Seeding realistic SOC alert emails...");
        List<AutomationEmail> samples = List.of(
            AutomationEmail.builder()
                .outlookMessageId("mock-msg-001")
                .subject("RECOVERED -STT-PROD4 Data Base COLLINE ACTIVEMQ_MSGS")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusMinutes(25))
                .bodyPreview("Incident STT-PROD4 Data Base COLLINE ACTIVEMQ_MSGS is back to normal state. Ticket GIS-238478 has been resolved.")
                .rawBody("Hi,\n\nIncident STT-PROD4 Data Base COLLINE ACTIVEMQ_MSGS is back to normal state.\n\nTicket GIS-238478 has been resolved.\n\nRegards,\nSOC Automation")
                .emailType(AutomationEmailType.RECOVERED)
                .ticketId("GIS-238478")
                .systemName("STT-PROD4")
                .severity("MEDIUM")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-002")
                .subject("TRIGGERED - ALLIANZ BE-PROD")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusMinutes(45))
                .bodyPreview("A new ticket has been raised for ALLIANZ BE-PROD. High CPU usage detected on app node 2.")
                .rawBody("Hi,\n\nA new ticket has been raised for ALLIANZ BE-PROD.\nIssue: High CPU usage (>95%) on node be-prod-02.\nTicket GIS-238490 created.\n\nRegards,\nAutomation Bot")
                .emailType(AutomationEmailType.TRIGGERED)
                .ticketId("GIS-238490")
                .systemName("ALLIANZ-PROD")
                .severity("CRITICAL")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-003")
                .subject("TRIGGERED - ALLIANZ BE-PI")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusHours(1).minusMinutes(10))
                .bodyPreview("A new ticket has been raised for ALLIANZ BE-PI. Connection timeout to payment gateway.")
                .rawBody("Hi,\n\nA new ticket has been raised for ALLIANZ BE-PI.\nGateway timeout on external endpoints.\nTicket GIS-238485.\n\nRegards,\nAutomation")
                .emailType(AutomationEmailType.TRIGGERED)
                .ticketId("GIS-238485")
                .systemName("ALLIANZ-PI")
                .severity("HIGH")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-004")
                .subject("OnPrem RECOVERED - Domain Controller Azure")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusHours(2).minusMinutes(30))
                .bodyPreview("Hi, The issue Domain Controller Azure sync latency is resolved.")
                .rawBody("Hi,\n\nThe issue Domain Controller Azure sync latency is back to normal.\nActive Directory replication completed successfully.\nTicket GIS-238410 resolved.\n\nRegards,")
                .emailType(AutomationEmailType.ON_PREM)
                .ticketId("GIS-238410")
                .systemName("ON-PREM-DC")
                .severity("MEDIUM")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-005")
                .subject("TRIGGERED - STT-PROD4 Data Base ORA-01653")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusHours(3))
                .bodyPreview("A new ticket has been raised for STT-PROD4: unable to extend table by 128 in tablespace.")
                .rawBody("Hi,\n\nA new ticket has been raised for STT-PROD4.\nError: ORA-01653 unable to extend table.\nTicket GIS-238350.\n\nRegards,\nDBA Team")
                .emailType(AutomationEmailType.TRIGGERED)
                .ticketId("GIS-238350")
                .systemName("STT-PROD4")
                .severity("CRITICAL")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-006")
                .subject("MUTED - STT-PROD4 Data Base Maintenance Silence")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusHours(4))
                .bodyPreview("Alert STT-PROD4 has been muted during scheduled maintenance window.")
                .rawBody("Hi,\n\nAlert STT-PROD4 DB has been muted by administrator until 18:00.\nReason: Scheduled DB index rebuild.\n\nRegards,")
                .emailType(AutomationEmailType.MUTED)
                .ticketId("GIS-238300")
                .systemName("STT-PROD4")
                .severity("LOW")
                .build(),

            AutomationEmail.builder()
                .outlookMessageId("mock-msg-007")
                .subject("Daily Recap of Open Onprem Incidents")
                .sender("automation@vermeg.com")
                .receivedAt(java.time.LocalDateTime.now().minusHours(5))
                .bodyPreview("Daily Summary: 3 Open incidents on On-prem infrastructure. 1 Critical, 2 Degraded.")
                .rawBody("Hi Team,\n\nDaily recap of Open Onprem Incidents:\n- 1 Critical (Backup cluster)\n- 2 Degraded (VPN Tunnel, Proxy)\nTotal tickets open: 3\n\nRegards,\nAymen BCHIR")
                .emailType(AutomationEmailType.DAILY_RECAP)
                .ticketId("GIS-RECAP")
                .systemName("ONPREM-INFRA")
                .severity("MEDIUM")
                .build()
        );

        int count = 0;
        for (AutomationEmail email : samples) {
            if (!emailRepository.existsByOutlookMessageId(email.getOutlookMessageId())) {
                emailRepository.save(email);
                count++;
            }
        }
        log.info("[AutoSOCUser] Seeded {} sample emails.", count);
        return count;
    }

    /**
     * Broadcast a new email to all WebSocket subscribers.
     * Frontend subscribes to /topic/autosoc/new-email for live updates.
     */
    private void broadcastNewEmail(AutomationEmail email) {
        try {
            messagingTemplate.convertAndSend("/topic/autosoc/new-email", email);
        } catch (Exception e) {
            log.warn("[AutoSOCUser] WebSocket broadcast failed: {}", e.getMessage());
        }
    }
}

