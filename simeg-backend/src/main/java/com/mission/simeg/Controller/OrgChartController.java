package com.mission.simeg.Controller;

import com.mission.simeg.Entites.DTO.OrgChartNodeDTO;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Services.OrgChartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/orgchart")
@RequiredArgsConstructor
public class OrgChartController {

    private final OrgChartService orgChartService;

    /**
     * Get the full organization tree starting from the root director
     */
    @GetMapping("/tree")
    public ResponseEntity<OrgChartNodeDTO> getOrgTree() {
        try {
            OrgChartNodeDTO tree = orgChartService.getFullOrgTree();
            return ResponseEntity.ok(tree);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get the root director (creates default if not exists)
     */
    @GetMapping("/root")
    public ResponseEntity<OrgChartNodeDTO> getRootDirector() {
        try {
            Utilisateur root = orgChartService.getOrCreateRootDirector();
            return ResponseEntity.ok(orgChartService.convertToDTO(root, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get a specific node with its subordinates
     */
    @GetMapping("/node/{userId}")
    public ResponseEntity<OrgChartNodeDTO> getNode(@PathVariable Long userId) {
        try {
            OrgChartNodeDTO node = orgChartService.getNodeWithSubordinates(userId);
            return ResponseEntity.ok(node);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get the hierarchy path from a user up to the root
     */
    @GetMapping("/path/{userId}")
    public ResponseEntity<List<OrgChartNodeDTO>> getHierarchyPath(@PathVariable Long userId) {
        try {
            List<OrgChartNodeDTO> path = orgChartService.getHierarchyPath(userId);
            return ResponseEntity.ok(path);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Assign a user to report to a supervisor
     */
    @PutMapping("/assign/{userId}/to/{supervisorId}")
    public ResponseEntity<OrgChartNodeDTO> assignToSupervisor(
            @PathVariable Long userId,
            @PathVariable Long supervisorId) {
        try {
            Utilisateur updated = orgChartService.assignToSupervisor(userId, supervisorId);
            return ResponseEntity.ok(orgChartService.convertToDTO(updated, false));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Remove a user from their supervisor (becomes unassigned)
     */
    @DeleteMapping("/unassign/{userId}")
    public ResponseEntity<OrgChartNodeDTO> removeFromSupervisor(@PathVariable Long userId) {
        try {
            Utilisateur updated = orgChartService.removeFromSupervisor(userId);
            return ResponseEntity.ok(orgChartService.convertToDTO(updated, false));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get all users not currently in the org chart hierarchy
     */
    @GetMapping("/unassigned")
    public ResponseEntity<List<OrgChartNodeDTO>> getUnassignedUsers() {
        try {
            List<OrgChartNodeDTO> unassigned = orgChartService.getUnassignedUsers();
            return ResponseEntity.ok(unassigned);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get the hierarchy history for a specific user
     */
    @GetMapping("/history/{userId}")
    public ResponseEntity<List<com.mission.simeg.Entites.HierarchyHistory>> getHierarchyHistory(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(orgChartService.getHierarchyHistory(userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
