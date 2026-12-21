package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Enum.EvaluationStatus;
import com.mission.simeg.Entites.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {

    @Query("SELECT e FROM Evaluation e LEFT JOIN FETCH e.evalue LEFT JOIN FETCH e.evaluateur")
    List<Evaluation> findAll();

    @Query("SELECT DISTINCT e FROM Evaluation e LEFT JOIN FETCH e.individualObjectives WHERE e.evalue.id = :userId")
    List<Evaluation> findByEvalueId(@org.springframework.data.repository.query.Param("userId") Long userId);

    List<Evaluation> findByEvaluateurId(Long evaluateurId);

    List<Evaluation> findByStatus(EvaluationStatus status);

    List<Evaluation> findByEvalueIdAndStatus(Long userId, EvaluationStatus status);

    @Query("SELECT e FROM Evaluation e " +
            "LEFT JOIN FETCH e.evalue u " +
            "LEFT JOIN FETCH u.supervisor " +
            "LEFT JOIN FETCH e.individualObjectives " +
            "LEFT JOIN FETCH e.evaluateur " +
            "LEFT JOIN FETCH e.campaign " +
            "WHERE e.id = :id")
    java.util.Optional<Evaluation> findByIdWithUserAndSupervisor(
            @org.springframework.data.repository.query.Param("id") Long id);
}
