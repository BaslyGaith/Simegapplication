package com.mission.simeg.Services;

import com.mission.simeg.Entites.FeedBack;
import com.mission.simeg.Entites.Presence;
import com.mission.simeg.Entites.Utilisateur;

import java.util.List;

public interface PresenceService {

    Presence addPresence(Presence presence);
    Presence updatePresence(Presence presence);
    List<Utilisateur> getAllPresence();
    Presence getPresenceById(long id);
    List<Presence> getPresenceByUtilisateurId(long utilisateurId);

}

