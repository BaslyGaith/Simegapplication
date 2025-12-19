package com.mission.simeg.Entites;

/**
 * Enum representing enrollment status
 */
public enum EnrollmentStatus {
    /** User has enrolled but training hasn't started */
    ENROLLED,

    /** User is actively participating in the training */
    IN_PROGRESS,

    /** User has completed the training successfully */
    COMPLETED,

    /** User withdrew from the training */
    WITHDRAWN
}
