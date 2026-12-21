package com.mission.simeg.Entites;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * AutomationEmail — Entity representing an email extracted from the
 * Outlook "Automations" folder by the AutoSOCUser agent.
 */
@Entity
@Table(name = "automation_emails",
        uniqueConstraints = @UniqueConstraint(columnNames = "outlook_message_id"))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AutomationEmail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Unique Microsoft Graph message ID — prevents duplicate inserts */
    @Column(name = "outlook_message_id", nullable = false, unique = true, length = 300)
    private String outlookMessageId;

    @Column(name = "subject", length = 500)
    private String subject;

    @Column(name = "sender", length = 200)
    private String sender;

    @Column(name = "received_at")
    private LocalDateTime receivedAt;

    /** First 500 characters of the email body */
    @Column(name = "body_preview", length = 1000)
    private String bodyPreview;

    /** Full raw HTML/text body of the email */
    @Column(name = "raw_body", columnDefinition = "TEXT")
    private String rawBody;

    /**
     * Classified type: TRIGGERED, RECOVERED, ON_PREM, MUTED,
     * DAILY_RECAP, AI_CLASSIFIED, UNKNOWN
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "email_type", length = 30)
    private AutomationEmailType emailType;

    /** Ticket reference extracted from body, e.g. GIS-238478 */
    @Column(name = "ticket_id", length = 100)
    private String ticketId;

    /** System/component name extracted from subject, e.g. STT-PROD4 */
    @Column(name = "system_name", length = 200)
    private String systemName;

    /** Severity level extracted (CRITICAL, HIGH, MEDIUM, LOW, UNKNOWN) */
    @Column(name = "severity", length = 30)
    private String severity;

    /** When the record was inserted in DB */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
