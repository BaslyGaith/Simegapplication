package com.mission.simeg.Entites.Enum;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TacheStatus {
    @JsonProperty("Open")
    OPEN,
    @JsonProperty("In Progress")
    IN_PROGRESS,
    @JsonProperty("Resolved")
    RESOLVED,
    @JsonProperty("Rejected")
    REJECTED;

    @JsonValue
    public String toValue() {
        if (this == IN_PROGRESS)
            return "In Progress";
        String name = name();
        return name.substring(0, 1).toUpperCase() + name.substring(1).toLowerCase();
    }

    @com.fasterxml.jackson.annotation.JsonCreator
    public static TacheStatus fromValue(String value) {
        if (value == null)
            return null;
        for (TacheStatus status : TacheStatus.values()) {
            if (status.name().equalsIgnoreCase(value.replace(" ", "_")) || status.toValue().equalsIgnoreCase(value)) {
                return status;
            }
        }
        return null;
    }
}
