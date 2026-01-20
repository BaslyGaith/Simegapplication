package com.mission.simeg.Controller.AI;

import com.mission.simeg.DTO.AIChatRequest;
import com.mission.simeg.DTO.AIChatResponse;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.AI.AIChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/AI")
@RequiredArgsConstructor
@CrossOrigin("*")
public class AIChatController {

    private final AIChatService aiChatService;
    private final UtilisateurRepository utilisateurRepository;

    @PostMapping("/chat")
    public ResponseEntity<AIChatResponse> chat(@RequestBody AIChatRequest request) {
        com.mission.simeg.Entites.Utilisateur currentUser = getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(aiChatService.generateResponse(request, currentUser.getId()));
    }

    private com.mission.simeg.Entites.Utilisateur getCurrentUser() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            String username = null;
            if (principal instanceof UserDetails) {
                username = ((UserDetails) principal).getUsername();
            } else if (principal instanceof String) {
                username = (String) principal;
            }

            if (username != null) {
                return utilisateurRepository.findByEmail(username).orElse(null);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
}
