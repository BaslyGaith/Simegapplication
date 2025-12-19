package com.mission.simeg.Services.Reclamation;

import com.mission.simeg.Entites.Reclamation;

import java.util.List;

public interface ReclamationService {
    Reclamation saveReclamation(Reclamation reclamation);
    Reclamation getReclamationById(Long id);
    List<Reclamation> getAllReclamations();
    Reclamation updateReclamation(Reclamation reclamation);
    void deleteReclamation(Long id);
}
