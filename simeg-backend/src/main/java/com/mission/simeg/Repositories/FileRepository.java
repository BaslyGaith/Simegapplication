package com.mission.simeg.Repositories;

import com.mission.simeg.Entites.FileEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FileRepository extends JpaRepository<FileEntity, Long> {
    List<FileEntity> findByUserId(Long userId);

    Optional<FileEntity> findByUserIdAndCategory(Long userId, String category);
}
