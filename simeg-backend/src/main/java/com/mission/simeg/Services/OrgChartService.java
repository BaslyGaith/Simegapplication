package com.mission.simeg.Services;

import com.mission.simeg.Entites.DTO.OrgChartNodeDTO;
import com.mission.simeg.Entites.Utilisateur;

import java.util.List;

public interface OrgChartService {

    /**
     * Get or create the root director (Principal Director)
     */
    Utilisateur getOrCreateRootDirector();

    /**
     * Get the full organization tree starting from root
     */
    OrgChartNodeDTO getFullOrgTree();

    /**
     * Get a single node with its direct subordinates
     */
    OrgChartNodeDTO getNodeWithSubordinates(Long userId);

    /**
     * Assign a user to report to a supervisor
     */
    Utilisateur assignToSupervisor(Long userId, Long supervisorId);

    /**
     * Remove a user from their supervisor (becomes unassigned)
     */
    Utilisateur removeFromSupervisor(Long userId);

    /**
     * Get all users who are not assigned to any supervisor (excluding root)
     */
    List<OrgChartNodeDTO> getUnassignedUsers();

    /**
     * Get the hierarchy path from a user up to the root
     */
    List<OrgChartNodeDTO> getHierarchyPath(Long userId);

    /**
     * Convert Utilisateur to OrgChartNodeDTO
     */
    OrgChartNodeDTO convertToDTO(Utilisateur user, boolean includeSubordinates);

    /**
     * Get the hierarchy history for a specific user
     */
    List<com.mission.simeg.Entites.HierarchyHistory> getHierarchyHistory(Long userId);
}
