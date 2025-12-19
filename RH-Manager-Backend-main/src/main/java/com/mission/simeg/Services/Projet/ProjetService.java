package com.mission.simeg.Services.Projet;

import com.mission.simeg.Entites.Projet;

import java.util.List;

public interface ProjetService {
    // crud fonction

    public Projet addProjet(Long teamId, Projet p);

    public Projet updateProjet(Long projectId, Projet project);

    public void deleteProjet(Long projectId);

    public com.mission.simeg.DTO.ProjectDetailsDTO getProjetById(Long projectId);

    public Projet getProjet(Long projectId);

    public List<Projet> getAllProjet();

    public List<Projet> getProjectsByUserId(Long userId);

    public List<Projet> getProjectsBySupervisorId(Long supervisorId);

    public List<com.mission.simeg.DTO.ProjectProgressDTO> getProjectProgressOverview(Long userId);

    public List<Projet> getUnassignedProjects();

    public List<com.mission.simeg.Entites.ProjetHistorique> getProjectHistory(Long projectId);
}
