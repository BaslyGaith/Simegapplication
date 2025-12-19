package com.mission.simeg.Services.Projet;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.EquipeHistorique;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Utilisateur;

import java.util.List;

public interface EquipeService {
    public Equipe addEquipe(Equipe equipe);

    public void updateEquipe(Long teamId, Equipe team);

    public void deleteEquipe(Long id);

    public Equipe getEquipe(Long id);

    public List<Equipe> getAllEquipe();

    public List<Equipe> getDeletedEquipes();

    public List<Equipe> getTeamsByUserId(Long userId);

    public List<Utilisateur> getMembres(Long teamId);

    public Utilisateur getManager(Long managerId);

    public List<Projet> getProjets(Long teamId);

    public List<Utilisateur> getAllUsers();

    public List<Projet> getAllProjects();

    void AddUser(Long teamId, Long userId);

    void deleteUser(Long teamId, Long userId);

    void AddProject(Long teamId, Long userId);

    void deleteProject(Long teamId, Long userId);

    void addEquipeHistorique(Long teamId, EquipeHistorique equipeHestorique);

    public List<EquipeHistorique> getAllTeamHistory(Long idEquipe);

    public List<com.mission.simeg.DTO.TaskDetailsDTO> getTeamTasksDetails(Long teamId);

    public List<Utilisateur> getEligibleDirectors();

    public List<Utilisateur> getAvailableManagers();

    public List<com.mission.simeg.Entites.Tache> getTasksByRole(Long userId);

}
