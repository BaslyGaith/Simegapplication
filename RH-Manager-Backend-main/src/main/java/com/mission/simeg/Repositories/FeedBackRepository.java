package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.FeedBack;
import com.mission.simeg.Entites.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeedBackRepository extends JpaRepository<FeedBack, Long> {
    List<FeedBack> findByUtilisateurEmployeFeedBack(Utilisateur user);
}
