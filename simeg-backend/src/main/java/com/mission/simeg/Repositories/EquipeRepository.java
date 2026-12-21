package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Equipe;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EquipeRepository extends JpaRepository<Equipe, Long> {
    Equipe findByNom(String nom);
    java.util.List<Equipe> findAllByNom(String nom);
}
