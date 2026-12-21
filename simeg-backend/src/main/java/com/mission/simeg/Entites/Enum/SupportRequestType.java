package com.mission.simeg.Entites.Enum;

public enum SupportRequestType {
    // IT Support Team
    CLIENT_EQUIPMENT_DECLARATION,
    HARDWARE_ASSETS_MANAGEMENT,
    ACCESS_RIGHT_MANAGEMENT,
    O365_SUPPORT,
    CYBERSECURITY,
    SOFTWARE,
    CLOUD_RESOURCES,
    ON_PREMISE_SERVER,
    NETWORK_INTERNET,
    SOC_MONITORING,
    EMPOWERED_CSR,
    AI_REQUESTS,

    // RH Team
    ATTESTATION_DE_TRAVAIL,
    TRAVEL_REQUEST,
    SALARY_CERTIFICATE,
    LEAVE_BALANCE_INQUIRY,
    EMPLOYEE_DOCUMENT_REQUEST,

    // Administrator Team
    NAME_CHANGE,
    ADDRESS_CHANGE,
    CONTRACT_MODIFICATION,
    ADMINISTRATIVE_DOCUMENT_REQUEST;

    public String getDisplayName() {
        return switch (this) {
            case CLIENT_EQUIPMENT_DECLARATION -> "Client Equipment Declaration";
            case HARDWARE_ASSETS_MANAGEMENT -> "Hardware Assets Management";
            case ACCESS_RIGHT_MANAGEMENT -> "Access Right Management";
            case O365_SUPPORT -> "O365 Support";
            case CYBERSECURITY -> "Cybersecurity";
            case SOFTWARE -> "Software";
            case CLOUD_RESOURCES -> "Cloud Resources";
            case ON_PREMISE_SERVER -> "On-Premise Server";
            case NETWORK_INTERNET -> "Network/Internet";
            case SOC_MONITORING -> "SOC Monitoring";
            case EMPOWERED_CSR -> "Empowered CSR";
            case AI_REQUESTS -> "AI Requests";
            case ATTESTATION_DE_TRAVAIL -> "Attestation de Travail";
            case TRAVEL_REQUEST -> "Travel Request";
            case SALARY_CERTIFICATE -> "Salary Certificate";
            case LEAVE_BALANCE_INQUIRY -> "Leave Balance Inquiry";
            case EMPLOYEE_DOCUMENT_REQUEST -> "Employee Document Request";
            case NAME_CHANGE -> "Name Change";
            case ADDRESS_CHANGE -> "Address Change";
            case CONTRACT_MODIFICATION -> "Contract Modification";
            case ADMINISTRATIVE_DOCUMENT_REQUEST -> "Administrative Document Request";
            default -> this.name();
        };
    }

    public String getTeamCategory() {
        return switch (this) {
            case CLIENT_EQUIPMENT_DECLARATION, HARDWARE_ASSETS_MANAGEMENT, ACCESS_RIGHT_MANAGEMENT,
                 O365_SUPPORT, CYBERSECURITY, SOFTWARE, CLOUD_RESOURCES, ON_PREMISE_SERVER,
                 NETWORK_INTERNET, SOC_MONITORING, EMPOWERED_CSR, AI_REQUESTS -> "IT_SUPPORT";
            case ATTESTATION_DE_TRAVAIL, TRAVEL_REQUEST, SALARY_CERTIFICATE,
                 LEAVE_BALANCE_INQUIRY, EMPLOYEE_DOCUMENT_REQUEST -> "RH";
            case NAME_CHANGE, ADDRESS_CHANGE, CONTRACT_MODIFICATION,
                 ADMINISTRATIVE_DOCUMENT_REQUEST -> "ADMINISTRATOR";
            default -> "UNKNOWN";
        };
    }

    public static java.util.List<SupportRequestType> getByTeamCategory(String category) {
        java.util.List<SupportRequestType> result = new java.util.ArrayList<>();
        for (SupportRequestType type : values()) {
            if (type.getTeamCategory().equals(category)) {
                result.add(type);
            }
        }
        return result;
    }
}
