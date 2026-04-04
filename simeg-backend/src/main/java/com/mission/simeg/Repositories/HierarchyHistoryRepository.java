package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.HierarchyHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface HierarchyHistoryRepository extends JpaRepository<HierarchyHistory, Long> {
    List<HierarchyHistory> findByUserIdOrderByStartDateDesc(Long userId);

    // Find the latest active assignment (where endDate is null)
    Optional<HierarchyHistory> findFirstByUserIdAndEndDateIsNullOrderByStartDateDesc(Long userId);
}
