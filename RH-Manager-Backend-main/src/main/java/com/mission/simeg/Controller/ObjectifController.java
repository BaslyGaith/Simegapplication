package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Enum.ObjectifStatus;
import com.mission.simeg.Entites.Objectif;
import com.mission.simeg.Services.ObjectifService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/objectifs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ObjectifController {

    private final ObjectifService objectifService;

    @PostMapping
    public ResponseEntity<Objectif> createObjectif(@RequestBody Objectif objectif) {
        Objectif created = objectifService.createObjectif(objectif);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Objectif> updateObjectif(@PathVariable Long id, @RequestBody Objectif objectif) {
        Objectif updated = objectifService.updateObjectif(id, objectif);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteObjectif(@PathVariable Long id) {
        objectifService.deleteObjectif(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Objectif> getById(@PathVariable Long id) {
        Objectif objectif = objectifService.getById(id);
        return ResponseEntity.ok(objectif);
    }

    @GetMapping
    public ResponseEntity<List<Objectif>> getAll() {
        List<Objectif> objectifs = objectifService.getAll();
        return ResponseEntity.ok(objectifs);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Objectif>> getByUser(@PathVariable Long userId) {
        List<Objectif> objectifs = objectifService.getByUser(userId);
        return ResponseEntity.ok(objectifs);
    }

    @GetMapping("/team/{equipeId}")
    public ResponseEntity<List<Objectif>> getByTeam(@PathVariable Long equipeId) {
        List<Objectif> objectifs = objectifService.getByTeam(equipeId);
        return ResponseEntity.ok(objectifs);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Objectif>> getByStatus(@PathVariable ObjectifStatus status) {
        List<Objectif> objectifs = objectifService.getByStatus(status);
        return ResponseEntity.ok(objectifs);
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<Objectif> updateProgress(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer progress = body.get("progress");
        Objectif objectif = objectifService.updateProgress(id, progress);
        return ResponseEntity.ok(objectif);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Objectif> changeStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        ObjectifStatus status = ObjectifStatus.valueOf(body.get("status"));
        Objectif objectif = objectifService.changeStatus(id, status);
        return ResponseEntity.ok(objectif);
    }
}
