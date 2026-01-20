package com.mission.simeg.Controller.Project;

import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Services.Projet.ProjetService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.AccessDeniedException;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/Project")
@RequiredArgsConstructor
public class ProjetController {

    private final ProjetService projetService;

    // Merge Two Teams try it

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Projet>> getAllProjects() {
        // ModelMapper modelMapper = new ModelMapper();
        List<Projet> teams = projetService.getAllProjet();

        return new ResponseEntity<List<Projet>>(teams, HttpStatus.OK);

    }

    @GetMapping(path = "/unassigned", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Projet>> getUnassignedProjects() {
        List<Projet> projects = projetService.getUnassignedProjects();
        return new ResponseEntity<>(projects, HttpStatus.OK);
    }

    @PostMapping(path = "/{teamId}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> CreateProject(@PathVariable long teamId, @RequestBody Projet projetResponse) {
        try {
            Projet p = projetService.addProjet(teamId, projetResponse);
            return ResponseEntity.ok(p);
        } catch (com.mission.simeg.Exceptions.UnauthorizedAccessException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> CreateProjectNoTeam(@RequestBody Projet projetResponse) {
        try {
            Projet p = projetService.addProjet(null, projetResponse);
            return ResponseEntity.ok(p);
        } catch (com.mission.simeg.Exceptions.UnauthorizedAccessException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }

    @GetMapping(path = "/{id}")
    public ResponseEntity<?> getProjectById(@PathVariable long id) {
        try {
            com.mission.simeg.DTO.ProjectDetailsDTO project = projetService.getProjetById(id);
            return ResponseEntity.ok(project);
        } catch (com.mission.simeg.Exceptions.UnauthorizedAccessException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }

    @PutMapping(path = "/{projectId}")
    public Projet updateProject(@PathVariable long projectId, @RequestBody Projet project) {
        Projet p = projetService.updateProjet(projectId, project);

        return p;
    }

    @GetMapping(path = "/history/{id}")
    public ResponseEntity<List<com.mission.simeg.Entites.ProjetHistorique>> getProjectHistory(
            @PathVariable long id) {
        return new ResponseEntity<>(projetService.getProjectHistory(id), HttpStatus.OK);
    }

    // Delete Skill Based on it's id
    @DeleteMapping(path = "/{id}")
    public ResponseEntity<Object> deleteUser(@PathVariable long id) {
        // Call SkillService to do the job
        projetService.deleteProjet(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    // get project by user id
    @GetMapping(path = "/user/{id}")
    public List<Projet> getProjectsByUserId(@PathVariable long id) {
        return projetService.getProjectsByUserId(id);
    }

    // get project by superviserid id
    @GetMapping(path = "/superviser/{id}")
    public List<Projet> getProjectsBySuperviserrId(@PathVariable long id) {
        return projetService.getProjectsBySupervisorId(id);
    }

    // Get project progress overview for leadership roles
    @GetMapping(path = "/progress-overview/{userId}")
    public ResponseEntity<List<com.mission.simeg.DTO.ProjectProgressDTO>> getProjectProgressOverview(
            @PathVariable long userId) {
        List<com.mission.simeg.DTO.ProjectProgressDTO> progressData = projetService
                .getProjectProgressOverview(userId);
        return new ResponseEntity<>(progressData, HttpStatus.OK);
    }
}
