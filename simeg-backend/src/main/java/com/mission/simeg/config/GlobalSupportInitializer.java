package com.mission.simeg.config;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class GlobalSupportInitializer {

    private final EquipeRepository equipeRepository;
    private final ProjetRepository projetRepository;

    @Bean
    public CommandLineRunner initSupportData() {
        return args -> {
            log.info(">>> [INITIALIZER] Checking Global Support data...");

            createSupportTeamAndProjet("IT Support Team", "Support IT Project");
            createSupportTeamAndProjet("Administrator Team", "Support Administrator Project");
            createSupportTeamAndProjet("RH Team", "Support RH Project");

            log.info(">>> [INITIALIZER] Global Support data check completed.");
        };
    }

    private void createSupportTeamAndProjet(String teamName, String projectName) {
        // 1. Check or Create Team
        java.util.List<Equipe> teams = equipeRepository.findAllByNom(teamName);
        Equipe team;

        if (teams != null && !teams.isEmpty()) {
            team = teams.get(0);
            log.info(">>> [INITIALIZER] Team '{}' already exists.", teamName);
        } else {
            team = new Equipe();
            team.setNom(teamName);
            team.setCreationDate(LocalDate.now()); // Today
            team.setNonRemovable(true);
            team = equipeRepository.save(team);
            log.info(">>> [INITIALIZER] Created new Team: {}", teamName);
        }

        // 2. Check or Create Project
        java.util.List<Projet> projects = projetRepository.findAllByProjectName(projectName);
        if (projects != null && !projects.isEmpty()) {
            Projet existingProject = projects.get(0);
            log.info(">>> [INITIALIZER] Project '{}' already exists.", projectName);
            boolean updated = false;
            // Ensure link
            if (existingProject.getTeam() == null
                    || existingProject.getTeam().getId() != team.getId()) {
                existingProject.setTeam(team);
                updated = true;
            }
            // Ensure nonRemovable
            if (!existingProject.isNonRemovable()) {
                existingProject.setNonRemovable(true);
                updated = true;
            }
            if (updated) {
                projetRepository.save(existingProject);
                log.info(">>> [INITIALIZER] Updated Project '{}' (linked team or set nonRemovable)", projectName);
            }
        } else {
            Projet project = new Projet();
            project.setProjectName(projectName);
            project.setProjectDesc("Global Support Project for " + teamName);
            project.setStatus(com.mission.simeg.Entites.Enum.ProjetStatus.ACTIVE); // Active status as Enum
            project.setNonRemovable(true);
            // Set Start Date 01-01-1993
            LocalDate startDate = LocalDate.of(1993, 1, 1);
            project.setStartDate(startDate);

            project.setTeam(team);
            projetRepository.save(project);
            log.info(">>> [INITIALIZER] Created new Project: {}", projectName);
        }
    }
}
