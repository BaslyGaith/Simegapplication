package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Equipe;
import com.mission.simeg.Entites.EquipeHistorique;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EquipeHistoriqueRepository extends JpaRepository<EquipeHistorique, Long> {
    List<EquipeHistorique> findByEquipe(Equipe team);
}
