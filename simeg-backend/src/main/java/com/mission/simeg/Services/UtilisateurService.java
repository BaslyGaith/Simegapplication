package com.mission.simeg.Services;

import com.mission.simeg.Entites.Utilisateur;

import java.util.List;

public interface UtilisateurService {
    Utilisateur saveUtilisateur(Utilisateur utilisateur);

    Utilisateur getUtilisateurById(Long id);

    Utilisateur getUtilisateurByEmail(String email);

    List<Utilisateur> getAllUtilisateurs();

    Utilisateur updateUtilisateur(Long id, Utilisateur utilisateur);

    void deleteUtilisateur(Long id);

    long countUtilisateur();

    List<Utilisateur> getUtilisateursBySupervisor(Long supervisorId);
}
