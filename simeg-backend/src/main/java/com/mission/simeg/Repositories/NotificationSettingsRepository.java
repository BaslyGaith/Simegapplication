package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.NotificationSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NotificationSettingsRepository extends JpaRepository<NotificationSettings, Long> {
    Optional<NotificationSettings> findByUserId(Long userId);
    void deleteByUserId(Long userId);
}
