package com.mission.simeg.Controller;

import com.mission.simeg.Entites.PerformanceCampaign;
import com.mission.simeg.Repositories.PerformanceCampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/performance-campaign")
@RequiredArgsConstructor
@CrossOrigin("*")
public class PerformanceCampaignController {

    private final PerformanceCampaignRepository repository;

    @GetMapping
    public List<PerformanceCampaign> getAll() {
        return repository.findAll();
    }

    @GetMapping("/active")
    public ResponseEntity<PerformanceCampaign> getActive() {
        List<PerformanceCampaign> campaigns = repository.findAll().stream()
                .filter(PerformanceCampaign::isActive)
                .toList();

        if (campaigns.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        // Return the latest active campaign if multiple exist (safety measure)
        return ResponseEntity.ok(campaigns.get(campaigns.size() - 1));
    }

    @PostMapping
    @Transactional
    @PreAuthorize("hasAuthority('ADMINISTRATEUR') or hasAuthority('RH')")
    public PerformanceCampaign create(@RequestBody PerformanceCampaign campaign) {
        System.out.println(">>> [PerformanceCampaignController] Create request received: " + campaign.getName());
        try {
            // Deactivate any existing active campaigns before creating a new one
            List<PerformanceCampaign> existingActive = repository.findAll().stream()
                    .filter(PerformanceCampaign::isActive)
                    .toList();

            for (PerformanceCampaign c : existingActive) {
                System.out.println("Deactivating campaign: " + c.getName() + " (ID: " + c.getId() + ")");
                c.setActive(false);
                repository.save(c);
            }

            campaign.setActive(true);
            PerformanceCampaign saved = repository.save(campaign);
            System.out.println("Successfully created campaign ID: " + saved.getId());
            return saved;
        } catch (Exception e) {
            System.err.println("!!! Error in PerformanceCampaignController.create: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasAuthority('ADMINISTRATEUR') or hasAuthority('RH')")
    public ResponseEntity<PerformanceCampaign> toggle(@PathVariable Long id) {
        return repository.findById(id).map(c -> {
            c.setActive(!c.isActive());
            return ResponseEntity.ok(repository.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }
}
