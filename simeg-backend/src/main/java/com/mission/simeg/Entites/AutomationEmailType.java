package com.mission.simeg.Entites;

/**
 * AutomationEmailType — classification of emails received in the
 * Outlook "Automations" folder.
 *
 * Classified by regex on subject/body, or by AI (Groq) when no pattern matches.
 */
public enum AutomationEmailType {

    /** 🔴 A new alert/ticket has been raised — system issue detected */
    TRIGGERED,

    /** 🟢 The issue is resolved — system back to normal state */
    RECOVERED,

    /** 🟠 On-premises alert (Domain Controller, On Prem infrastructure) */
    ON_PREM,

    /** 🔇 Alert has been muted/silenced */
    MUTED,

    /** 📋 Daily summary/recap digest email */
    DAILY_RECAP,

    /** 🤖 Classified by Groq AI (no regex pattern matched) */
    AI_CLASSIFIED,

    /** ❓ Could not determine type */
    UNKNOWN
}
