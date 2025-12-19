package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.Groupe;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Repositories.EquipeRepository;
import com.mission.simeg.Repositories.GroupeRepository;
import com.mission.simeg.Repositories.ProjetRepository;
import com.mission.simeg.Services.GroupeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GroupeServiceImpl implements GroupeService {

    private final GroupeRepository groupeRepository;
    private final EquipeRepository equipeRepository;
    private final ProjetRepository projetRepository;

    @Override
    public Groupe createGroupe(Long equipeId, Groupe groupe) {
        Equipe equipe = equipeRepository.findById(equipeId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        groupe.setEquipe(equipe);
        groupe.setDateCreation(LocalDate.now());
        return groupeRepository.save(groupe);
    }

    @Override
    public Groupe updateGroupe(Long id, Groupe groupe) {
        Groupe existingGroupe = getGroupe(id);
        existingGroupe.setNom(groupe.getNom());
        existingGroupe.setDescription(groupe.getDescription());
        return groupeRepository.save(existingGroupe);
    }

    @Override
    public void deleteGroupe(Long id) {
        groupeRepository.deleteById(id);
    }

    @Override
    public Groupe getGroupe(Long id) {
        return groupeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Group not found"));
    }

    @Override
    public List<Groupe> getGroupesByTeam(Long equipeId) {
        return groupeRepository.findByEquipeId(equipeId);
    }

    @Override
    @Transactional
    public void migrateExistingProjects() {
        List<Equipe> allTeams = equipeRepository.findAll();

        for (Equipe team : allTeams) {
            // Check if team has projects but no groups
            List<Projet> teamProjects = team.getProjets();
            List<Groupe> teamGroups = groupeRepository.findByEquipeId(team.getId());

            if (!teamProjects.isEmpty() && teamGroups.isEmpty()) {
                // Create default group
                Groupe defaultGroup = new Groupe();
                defaultGroup.setNom("Default Group");
                defaultGroup.setDescription("Auto-generated group for existing projects");
                defaultGroup.setDateCreation(LocalDate.now());
                defaultGroup.setEquipe(team);

                defaultGroup = groupeRepository.save(defaultGroup);

                // Assign all existing projects to this group
                for (Projet project : teamProjects) {
                    if (project.getGroupe() == null) {
                        project.setGroupe(defaultGroup);
                        projetRepository.save(project);
                    }
                }
            }
        }
    }
}
