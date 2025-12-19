package com.mission.simeg.Services;

import com.mission.simeg.Entites.Groupe;
import java.util.List;

public interface GroupeService {
    Groupe createGroupe(Long equipeId, Groupe groupe);

    Groupe updateGroupe(Long id, Groupe groupe);

    void deleteGroupe(Long id);

    Groupe getGroupe(Long id);

    List<Groupe> getGroupesByTeam(Long equipeId);

    void migrateExistingProjects();
}
