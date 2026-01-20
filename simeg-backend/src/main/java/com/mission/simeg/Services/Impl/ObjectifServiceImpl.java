package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Enum.ObjectifStatus;
import com.mission.simeg.Entites.Objectif;
import com.mission.simeg.Repositories.ObjectifRepository;
import com.mission.simeg.Services.ObjectifService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ObjectifServiceImpl implements ObjectifService {

    private final ObjectifRepository objectifRepository;

    @Override
    public Objectif createObjectif(Objectif objectif) {
        return objectifRepository.save(objectif);
    }

    @Override
    public Objectif updateObjectif(Long id, Objectif objectif) {
        Objectif existing = getById(id);
        existing.setTitre(objectif.getTitre());
        existing.setDescription(objectif.getDescription());
        existing.setDateDebut(objectif.getDateDebut());
        existing.setDateFin(objectif.getDateFin());
        existing.setPriorite(objectif.getPriorite());
        if (objectif.getProgressPercentage() != null) {
            existing.setProgressPercentage(objectif.getProgressPercentage());
        }
        return objectifRepository.save(existing);
    }

    @Override
    public void deleteObjectif(Long id) {
        objectifRepository.deleteById(id);
    }

    @Override
    public Objectif getById(Long id) {
        return objectifRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Objectif not found with id: " + id));
    }

    @Override
    public List<Objectif> getByUser(Long userId) {
        return objectifRepository.findByUtilisateurIdOrderByDateFinAsc(userId);
    }

    @Override
    public List<Objectif> getByTeam(Long equipeId) {
        return objectifRepository.findByEquipeIdOrderByDateFinAsc(equipeId);
    }

    @Override
    public List<Objectif> getByStatus(ObjectifStatus status) {
        return objectifRepository.findByStatus(status);
    }

    @Override
    public List<Objectif> getAll() {
        return objectifRepository.findAll();
    }

    @Override
    public Objectif updateProgress(Long id, Integer progress) {
        Objectif objectif = getById(id);
        objectif.setProgressPercentage(Math.min(100, Math.max(0, progress)));

        // Automatically update status based on progress
        if (progress >= 100) {
            objectif.setStatus(ObjectifStatus.COMPLETED);
        } else if (progress > 0) {
            objectif.setStatus(ObjectifStatus.IN_PROGRESS);
        }

        return objectifRepository.save(objectif);
    }

    @Override
    public Objectif changeStatus(Long id, ObjectifStatus status) {
        Objectif objectif = getById(id);
        objectif.setStatus(status);

        // If completed, set progress to 100%
        if (status == ObjectifStatus.COMPLETED) {
            objectif.setProgressPercentage(100);
        }

        return objectifRepository.save(objectif);
    }
}
