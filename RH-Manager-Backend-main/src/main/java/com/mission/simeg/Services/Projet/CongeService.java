package com.mission.simeg.Services.Projet;

    import com.mission.simeg.Entites.Conge;
    import com.mission.simeg.Entites.Enum.ApprovalStatus;

    import java.util.List;

public interface CongeService {
    Conge saveConge(Conge conge);
    Conge getCongeById(Long id);
    List<Conge> getAllConges();
    Conge updateConge(Long id, Conge conge);
    void deleteConge(Long id);
    int getCasualLeaveCount();
    int getSickLeaveCount();
    int getPersonalDaysCount();

    Conge updateApprovalStatus(Long id, ApprovalStatus status);



}
