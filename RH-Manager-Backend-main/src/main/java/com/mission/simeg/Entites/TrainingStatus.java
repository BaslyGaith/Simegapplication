package com.mission.simeg.Entites;

/**
 * Enum representing training status
 */
public enum TrainingStatus {
    /** Training is scheduled and open for enrollment */
    UPCOMING,

    /** Training is currently ongoing */
    ONGOING,

    /** Training has been completed */
    COMPLETED,

    /** Training has been cancelled */
    CANCELLED
}
