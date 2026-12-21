package com.mission.simeg.DTO;

import com.mission.simeg.Entites.AutomationEmailType;
import lombok.*;

import java.time.LocalDateTime;

/**
 * AutomationEmailDTO — DTO returned by the AutoSOCUser REST API.
 * Maps AutomationEmail entity fields for frontend consumption.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AutomationEmailDTO {

    private Long id;
    private String outlookMessageId;
    private String subject;
    private String sender;
    private LocalDateTime receivedAt;
    private String bodyPreview;
    private AutomationEmailType emailType;
    private String emailTypeBadge;   // e.g. "🔴 TRIGGERED" for UI display
    private String ticketId;
    private String systemName;
    private String severity;
    private LocalDateTime createdAt;
}
