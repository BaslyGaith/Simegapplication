package com.mission.simeg.Controller.Project;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.EquipeHistorique;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Services.Projet.EquipeService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequiredArgsConstructor
@RequestMapping("/Equipe")
public class EquipeController {

    private final EquipeService equipeService;

    @GetMapping
    public List<Equipe> getEquipes() {
        return equipeService.getAllEquipe();
    }

    @PostMapping
    public void addEquipe(@RequestBody Equipe equipe) {
        System.out.println(equipe);

        equipeService.addEquipe(equipe);
    }

    @PutMapping("/{teamId}")
    public void updateEquipe(@PathVariable Long teamId, @RequestBody Equipe equipe) {
        equipeService.updateEquipe(teamId, equipe);
    }

    @DeleteMapping("/{id}")
    public void deleteEquipe(@PathVariable Long id) {
        equipeService.deleteEquipe(id);
    }

    @GetMapping("/{id}")
    public Equipe getEquipe(@PathVariable Long id) {
        return equipeService.getEquipe(id);
    }

    @GetMapping("/getUsers")
    public List<Utilisateur> getUsers() {
        return equipeService.getAllUsers();
    }

    @GetMapping("/getEligibleDirectors")
    public List<Utilisateur> getEligibleDirectors() {
        return equipeService.getEligibleDirectors();
    }

    @GetMapping("/getAvailableManagers")
    public List<Utilisateur> getAvailableManagers() {
        return equipeService.getAvailableManagers();
    }

    @GetMapping("/getProjects")
    public List<Projet> getProjects() {
        return equipeService.getAllProjects();
    }

    @GetMapping("/teamMembers/{id}")
    public List<Utilisateur> getMembres(@PathVariable Long id) {
        return equipeService.getMembres(id);
    }

    @GetMapping("/teamManager/{id}")
    public Utilisateur getManager(@PathVariable Long id) {
        return equipeService.getManager(id);
    }

    @GetMapping("/teamProjects/{id}")
    public List<Projet> getProjects(@PathVariable Long id) {
        return equipeService.getProjets(id);
    }

    @PostMapping("/addMembre/{teamId}/{UserId}")
    public org.springframework.http.ResponseEntity<?> AddMember(@PathVariable Long teamId, @PathVariable Long UserId) {
        try {
            equipeService.AddUser(teamId, UserId);
            return org.springframework.http.ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return org.springframework.http.ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity
                    .badRequest()
                    .body("Error adding user to team: " + e.getMessage());
        }
    }

    @DeleteMapping("/deleteMembre/{teamId}/{UserId}")
    public org.springframework.http.ResponseEntity<?> deleteMember(@PathVariable Long teamId,
            @PathVariable Long UserId) {
        try {
            equipeService.deleteUser(teamId, UserId);
            return org.springframework.http.ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return org.springframework.http.ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    @PostMapping("/addProject/{teamId}/{ProjectId}")
    public void AddProject(@PathVariable Long teamId, @PathVariable Long ProjectId) {
        equipeService.AddProject(teamId, ProjectId);
    }

    @DeleteMapping("/deleteProject/{teamId}/{ProjectId}")
    public org.springframework.http.ResponseEntity<?> deleteProject(@PathVariable Long teamId,
            @PathVariable Long ProjectId) {
        try {
            equipeService.deleteProject(teamId, ProjectId);
            return org.springframework.http.ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            // Return the error message from the service layer
            return org.springframework.http.ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    @GetMapping("/getTeamsByUser/{userId}")
    public List<Equipe> getTeamsByUserId(@PathVariable Long userId) {
        return equipeService.getTeamsByUserId(userId);
    }

    @GetMapping("/getTeamHistory/{id}")
    public List<EquipeHistorique> getTeamHistory(@PathVariable Long id) {
        return equipeService.getAllTeamHistory(id);
    }

    @GetMapping("/deleted")
    public List<Equipe> getDeletedTeams() {
        return equipeService.getDeletedEquipes();
    }

    @PostMapping("/addTeamHistory")
    public void addTeamHistory(@RequestBody EquipeHistorique equipeHistorique, @RequestBody Long teamId) {
        equipeService.addEquipeHistorique(teamId, equipeHistorique);
    }

    @GetMapping("/getTeamTasksDetails/{id}")
    public List<com.mission.simeg.DTO.TaskDetailsDTO> getTeamTasksDetails(@PathVariable Long id) {
        return equipeService.getTeamTasksDetails(id);
    }

    @GetMapping("/getTasksByRole/{userId}")
    public List<com.mission.simeg.Entites.Tache> getTasksByRole(@PathVariable Long userId) {
        return equipeService.getTasksByRole(userId);
    }

    // @GetMapping("/getAllProjects")
    // public List<Projet> getAllProjects() {
    // return equipeService.getAllProjects();
    // }
    //
    // @GetMapping("/getAllManagers")
    // public List<Utilisateur> getAllManagers() {
    // return equipeService.getAllManagers();
    // }
    //

}
