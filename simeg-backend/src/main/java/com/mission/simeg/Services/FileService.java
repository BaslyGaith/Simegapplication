package com.mission.simeg.Services;

import com.mission.simeg.Entites.FileEntity;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FileService {
    FileEntity storeFile(MultipartFile file, long userId);

    FileEntity storeLeaveAttachment(MultipartFile file, long userId);

    FileEntity getFile(long userId);

    public List<FileEntity> getAllFiles();

    FileEntity getFileById(Long id);
}
