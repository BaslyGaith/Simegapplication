package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.SousTache;
import com.mission.simeg.Entites.Tache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TacheRepository extends JpaRepository<Tache, Long> {
    List<Tache> findTacheByProjetId(Long id);

    // create function getTacheByProjectIdAndUserId
    List<Tache> findTacheByProjetIdAndMembresId(Long projectId, Long memberId);

    List<Tache> findTacheByMembresId(Long id);

    List<Tache> findTacheByParticipantsId(Long id);

    // Custom query to eagerly load membres
    // Custom query to eagerly load membres, subtasks, creator, and comments
    @Query("SELECT t FROM Tache t LEFT JOIN FETCH t.projet p LEFT JOIN FETCH p.team LEFT JOIN FETCH t.membres LEFT JOIN FETCH t.participants LEFT JOIN FETCH t.sousTaches LEFT JOIN FETCH t.createdBy LEFT JOIN FETCH t.commentaires LEFT JOIN FETCH t.historique WHERE t.id = :id")
    Optional<Tache> findByIdWithMembres(@Param("id") Long id);

    // Support request queries
    List<Tache> findByCreatedById(Long creatorId);

    List<Tache> findByCreatedByIdAndIsSupportRequestTrue(Long creatorId);

    List<Tache> findByProjetIdAndIsSupportRequestTrue(Long projectId);

    @Query("SELECT t FROM Tache t WHERE t.isSupportRequest = true ORDER BY t.createdAt DESC")
    List<Tache> findAllSupportRequests();

    @Query("SELECT t FROM Tache t JOIN t.membres m WHERE m.id = :userId " +
            "AND ((t.dateDebut <= :end AND t.dateFin >= :start))")
    List<Tache> findOverlappingTasksForUser(@Param("userId") Long userId,
            @Param("start") java.time.LocalDate start,
            @Param("end") java.time.LocalDate end);

    // List<List<SousTache>> findvalidatedChecklistsByUser(long userId);
}
