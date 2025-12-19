package com.mission.simeg.Controller;

import com.mission.simeg.Entites.Groupe;
import com.mission.simeg.Services.GroupeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/Groups")
@RequiredArgsConstructor
@CrossOrigin("*")
public class GroupeController {

    private final GroupeService groupeService;

    @PostMapping("/team/{teamId}")
    public ResponseEntity<Groupe> createGroupe(@PathVariable Long teamId, @RequestBody Groupe groupe) {
        return new ResponseEntity<>(groupeService.createGroupe(teamId, groupe), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Groupe> updateGroupe(@PathVariable Long id, @RequestBody Groupe groupe) {
        return new ResponseEntity<>(groupeService.updateGroupe(id, groupe), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGroupe(@PathVariable Long id) {
        groupeService.deleteGroupe(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Groupe> getGroupe(@PathVariable Long id) {
        return new ResponseEntity<>(groupeService.getGroupe(id), HttpStatus.OK);
    }

    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<Groupe>> getGroupesByTeam(@PathVariable Long teamId) {
        return new ResponseEntity<>(groupeService.getGroupesByTeam(teamId), HttpStatus.OK);
    }

    @PostMapping("/migrate")
    public ResponseEntity<String> runMigration() {
        groupeService.migrateExistingProjects();
        return new ResponseEntity<>("Migration completed successfully", HttpStatus.OK);
    }
}
