package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Depense;
import com.mission.simeg.Entites.Enum.DepenseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DepenseRepository extends JpaRepository<Depense, Long> {
    List<Depense> findByEmployeeId(Long employeeId);

    List<Depense> findByStatus(DepenseStatus status);
}
