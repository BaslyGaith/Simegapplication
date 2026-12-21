package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProjetRepository extends JpaRepository<Projet, Long> {

    // Custom query to fetch project with team and team members
    @Query("SELECT p FROM Projet p LEFT JOIN FETCH p.team t LEFT JOIN FETCH t.membres WHERE p.id = :projectId")
    Optional<Projet> findByIdWithTeamAndMembers(@Param("projectId") Long projectId);

    @Query("SELECT p FROM Projet p LEFT JOIN FETCH p.team")
    java.util.List<Projet> findAllWithTeam();

    @Query("SELECT DISTINCT p FROM Projet p LEFT JOIN FETCH p.team t LEFT JOIN FETCH t.membres")
    java.util.List<Projet> findAllWithTeamAndMembers();

    java.util.List<Projet> findByTeamId(Long teamId);

    java.util.List<Projet> findByTeamIsNull();

    @Query("SELECT DISTINCT p FROM Projet p LEFT JOIN FETCH p.taches")
    java.util.List<Projet> findAllWithTaches();

    Projet findByProjectName(String projectName);
    java.util.List<Projet> findAllByProjectName(String projectName);
}
