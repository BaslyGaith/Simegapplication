package com.mission.simeg.Services;

import com.mission.simeg.Entites.Enum.SupportRequestType;
import com.mission.simeg.Entites.Tache;

import java.util.List;

public interface SupportRequestService {

    /**
     * Create a new support request (task) assigned to the appropriate team's
     * manager
     */
    Tache createSupportRequest(String title, String description, SupportRequestType requestType, Long creatorId);

    /**
     * Get all support requests created by a specific user
     */
    List<Tache> getMyRequests(Long userId);

    /**
     * Get all support requests for a specific team (for team managers)
     */
    List<Tache> getTeamRequests(String teamName);

    /**
     * Get support request types for a specific team category
     */
    List<SupportRequestType> getRequestTypesByTeam(String teamCategory);
}
