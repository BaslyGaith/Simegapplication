package com.mission.simeg.Services.Projet;

import com.mission.simeg.Entites.SousTache;
import com.mission.simeg.Entites.Tache;

import java.util.List;
import java.util.Optional;

public interface TacheService {
    // CRUD operations
    void addTache(Tache tache);

    void updateTache(Tache tache);

    void deleteTache(Long id);

    Optional<Tache> getTache(Long id);

    List<Tache> getAllTache();

    List<Tache> getTodosByProjectIdAndUserId(long projectId, long userId);

    List<Tache> getTasksByUserId(Long userId);

    List<List<SousTache>> getValidatedChecklistsByUser(long userId);

    com.mission.simeg.DTO.CommentaireDTO addComment(Long taskId, String text, Long userId);

    com.mission.simeg.DTO.CommentaireDTO updateComment(Long commentId, String text);

    void deleteComment(Long commentId);
}
