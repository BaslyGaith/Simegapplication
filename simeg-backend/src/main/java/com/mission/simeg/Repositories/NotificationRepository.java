package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Notification> findByUserIdAndIsReadFalse(Long userId);

    List<Notification> findByUserIdAndMessageAndCreatedAtAfter(Long userId, String message, java.util.Date date);
    void deleteByUserId(Long userId);
}
