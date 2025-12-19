package com.mission.simeg.Services;

import com.mission.simeg.Entites.Enum.ObjectifStatus;
import com.mission.simeg.Entites.Objectif;

import java.util.List;

public interface ObjectifService {

    Objectif createObjectif(Objectif objectif);

    Objectif updateObjectif(Long id, Objectif objectif);

    void deleteObjectif(Long id);

    Objectif getById(Long id);

    List<Objectif> getByUser(Long userId);

    List<Objectif> getByTeam(Long equipeId);

    List<Objectif> getByStatus(ObjectifStatus status);

    List<Objectif> getAll();

    Objectif updateProgress(Long id, Integer progress);

    Objectif changeStatus(Long id, ObjectifStatus status);
}
