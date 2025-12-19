package com.mission.simeg.Services.Impl.Project;

import com.mission.simeg.Entites.Conge;
import com.mission.simeg.Entites.Enum.ApprovalStatus;
import com.mission.simeg.Repositories.CongeRepository;
import com.mission.simeg.Services.Projet.CongeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CongeServiceImpl implements CongeService {
    @Autowired
    private CongeRepository congeRepository;

    @Override
    public Conge saveConge(Conge conge) {
        return congeRepository.save(conge);
    }

    @Override
    public Conge getCongeById(Long id) {
        Optional<Conge> conge = congeRepository.findById(id);
        return conge.orElse(null);
    }

    @Override
    public List<Conge> getAllConges() {
        return congeRepository.findAll();
    }

    @Override
    public Conge updateConge(Long id, Conge conge) {
        Optional<Conge> congeToUpdate = congeRepository.findById(id);
        if (congeToUpdate.isPresent()) {
            Conge updatedConge = congeToUpdate.get();
            updatedConge.setDateDebut(conge.getDateDebut());
            updatedConge.setDateFin(conge.getDateFin());
            updatedConge.setType(conge.getType());
            updatedConge.setDescription(conge.getDescription());
            return congeRepository.save(updatedConge);
        }
        return null;
    }

    @Override
    public void deleteConge(Long id) {
        congeRepository.deleteById(id);
    }

    @Override
    public int getCasualLeaveCount() {
        return congeRepository.countCasualLeave();
    }

    @Override
    public int getSickLeaveCount() {
        return congeRepository.countSickLeave();
    }

    @Override
    public int getPersonalDaysCount() {
        return congeRepository.countPersonalDays();
    }

    @Override
    public Conge updateApprovalStatus(Long id, ApprovalStatus status) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Invalid Conge ID: " + id);
        }
        if (status == null) {
            throw new IllegalArgumentException("ApprovalStatus cannot be null");
        }
        Optional<Conge> optionalConge = congeRepository.findById(id);
        if (optionalConge.isPresent()) {
            Conge conge = optionalConge.get();
            conge.setStatus(status);
            return congeRepository.save(conge);
        } else {
            throw new RuntimeException("Conge with id " + id + " not found");
        }
    }

}
