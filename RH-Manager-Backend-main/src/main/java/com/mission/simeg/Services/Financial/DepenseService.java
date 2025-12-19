package com.mission.simeg.Services.Financial;

import com.mission.simeg.Entites.Depense;
import com.mission.simeg.Entites.Enum.DepenseStatus;

import java.util.List;

public interface DepenseService {
    Depense createDepense(Depense depense, Long employeeId);

    Depense updateStatus(Long id, DepenseStatus status, String comment);

    List<Depense> getAllDepenses();

    List<Depense> getDepensesByEmployee(Long employeeId);

    List<Depense> getDepensesByStatus(DepenseStatus status);

    void deleteDepense(Long id);
}
