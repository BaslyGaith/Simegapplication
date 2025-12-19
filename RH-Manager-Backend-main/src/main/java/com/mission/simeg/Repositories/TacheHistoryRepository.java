package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.TacheHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TacheHistoryRepository extends JpaRepository<TacheHistory, Long> {
    List<TacheHistory> findByTacheIdOrderByModifiedAtDesc(long tacheId);
}
