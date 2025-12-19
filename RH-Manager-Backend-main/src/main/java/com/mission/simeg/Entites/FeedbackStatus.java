package com.mission.simeg.Entites;

/**
 * Enum representing the status of a 360-degree feedback cycle
 */
public enum FeedbackStatus {
    /** Feedback cycle is being prepared but not yet active */
    DRAFT,

    /** Feedback cycle is active and accepting responses */
    ACTIVE,

    /** All responses received, pending final review */
    COMPLETED,

    /** Feedback cycle is closed and results are final */
    CLOSED
}
