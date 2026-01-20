package com.mission.simeg.Services.Impl.Financial;

import com.mission.simeg.Entites.Depense;
import com.mission.simeg.Entites.Enum.DepenseStatus;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.DepenseRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.Financial.DepenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DepenseServiceImpl implements DepenseService {

    private final DepenseRepository depenseRepository;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public Depense createDepense(Depense depense, Long employeeId) {
        Utilisateur employee = utilisateurRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        depense.setEmployee(employee);
        depense.setDate(LocalDate.now());
        depense.setStatus(DepenseStatus.PENDING);
        return depenseRepository.save(depense);
    }

    @Override
    public Depense updateStatus(Long id, DepenseStatus status, String comment) {
        Depense depense = depenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Depense not found"));
        depense.setStatus(status);
        if (comment != null) {
            depense.setComment(comment);
        }
        return depenseRepository.save(depense);
    }

    @Override
    public List<Depense> getAllDepenses() {
        return depenseRepository.findAll();
    }

    @Override
    public List<Depense> getDepensesByEmployee(Long employeeId) {
        return depenseRepository.findByEmployeeId(employeeId);
    }

    @Override
    public List<Depense> getDepensesByStatus(DepenseStatus status) {
        return depenseRepository.findByStatus(status);
    }

    @Override
    public void deleteDepense(Long id) {
        depenseRepository.deleteById(id);
    }
}
