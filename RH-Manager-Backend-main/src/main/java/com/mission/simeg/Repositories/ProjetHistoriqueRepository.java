package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.ProjetHistorique;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjetHistoriqueRepository extends JpaRepository<ProjetHistorique, Long> {
    List<ProjetHistorique> findByProjetIdOrderByDateDesc(Long projetId);
}
