package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Enum.SupportRequestType;
import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Services.SupportRequestService;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Entites.Utilisateur;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/support-requests")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class SupportRequestController {

    private final SupportRequestService supportRequestService;
    private final UtilisateurRepository utilisateurRepository;

    /**
     * Create a new support request
     */
    @PostMapping
    public ResponseEntity<Tache> createSupportRequest(@RequestBody CreateSupportRequestDTO request) {
        log.info("Creating support request: {}", request);

        Long userId = getCurrentUserId();
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        SupportRequestType requestType = SupportRequestType.valueOf(request.requestType());
        Tache supportRequest = supportRequestService.createSupportRequest(
                request.title(),
                request.description(),
                requestType,
                userId);

        return ResponseEntity.ok(supportRequest);
    }

    /**
     * Get current user's support requests
     */
    @GetMapping("/my-requests")
    public ResponseEntity<List<Tache>> getMyRequests() {
        Long userId = getCurrentUserId();
        if (userId == null) {
            return ResponseEntity.status(401).build();
        }

        List<Tache> requests = supportRequestService.getMyRequests(userId);
        return ResponseEntity.ok(requests);
    }

    /**
     * Get support requests for a specific team (for team managers)
     */
    @GetMapping("/team/{teamName}")
    public ResponseEntity<List<Tache>> getTeamRequests(@PathVariable String teamName) {
        List<Tache> requests = supportRequestService.getTeamRequests(teamName);
        return ResponseEntity.ok(requests);
    }

    /**
     * Get available request types for a team category
     */
    @GetMapping("/types/{teamCategory}")
    public ResponseEntity<List<Map<String, String>>> getRequestTypes(@PathVariable String teamCategory) {
        List<SupportRequestType> types = supportRequestService.getRequestTypesByTeam(teamCategory);
        java.util.List<java.util.Map<String, String>> result = new java.util.ArrayList<>();
        for (SupportRequestType type : types) {
            java.util.Map<String, String> map = new java.util.HashMap<>();
            map.put("value", type.name());
            map.put("displayName", type.getDisplayName());
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }

    /**
     * Get all team categories
     */
    @GetMapping("/teams")
    public ResponseEntity<List<Map<String, String>>> getTeams() {
        java.util.List<java.util.Map<String, String>> teams = new java.util.ArrayList<>();

        java.util.Map<String, String> itTeam = new java.util.HashMap<>();
        itTeam.put("value", "IT_SUPPORT");
        itTeam.put("displayName", "IT Support Team");
        teams.add(itTeam);

        java.util.Map<String, String> rhTeam = new java.util.HashMap<>();
        rhTeam.put("value", "RH");
        rhTeam.put("displayName", "RH Team");
        teams.add(rhTeam);

        java.util.Map<String, String> adminTeam = new java.util.HashMap<>();
        adminTeam.put("value", "ADMINISTRATOR");
        adminTeam.put("displayName", "Administrator Team");
        teams.add(adminTeam);

        return ResponseEntity.ok(teams);
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        String email = null;
        if (principal instanceof UserDetails) {
            email = ((UserDetails) principal).getUsername();
        } else if (principal instanceof String) {
            email = (String) principal;
        }

        if (email != null) {
            return utilisateurRepository.findByEmail(email)
                    .map(Utilisateur::getId)
                    .orElse(null);
        }
        return null;
    }

    // DTO for creating support requests
    public record CreateSupportRequestDTO(
            String title,
            String description,
            String requestType) {
    }
}
