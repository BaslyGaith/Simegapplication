package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.FileEntity;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Exceptions.FileStorageException;
import com.mission.simeg.Repositories.FileRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.FileService;
import com.mission.simeg.Services.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {
    private final FileRepository dbFileRepository;
    private final UtilisateurService userService;
    private final UtilisateurRepository utilisateurRepository;

    @Override
    public FileEntity storeFile(MultipartFile file, long userId) {
        // Delete previous profile picture if exists
        dbFileRepository.findByUserIdAndCategory(userId, "PROFILE")
                .ifPresent(dbFileRepository::delete);
        String fileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        try {
            if (fileName.contains("..")) {
                throw new FileStorageException("Sorry! Filename contains invalid path sequence " + fileName);
            }
            FileEntity dbFile = new FileEntity();
            Utilisateur user = userService.getUtilisateurById(userId);
            user.setProfileImage(null);
            utilisateurRepository.save(user);
            dbFile.setUser(user);
            dbFile.setFileName(fileName);
            dbFile.setFileType(file.getContentType());
            dbFile.setData(file.getBytes());
            dbFile.setCategory("PROFILE");
            return dbFileRepository.save(dbFile);
        } catch (IOException ex) {
            throw new FileStorageException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }

    @Override
    public FileEntity storeLeaveAttachment(MultipartFile file, long userId) {
        String fileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        try {
            if (fileName.contains("..")) {
                throw new FileStorageException("Sorry! Filename contains invalid path sequence " + fileName);
            }
            FileEntity dbFile = new FileEntity();
            Utilisateur user = userService.getUtilisateurById(userId);
            dbFile.setUser(user);
            dbFile.setFileName(fileName);
            dbFile.setFileType(file.getContentType());
            dbFile.setData(file.getBytes());
            dbFile.setCategory("LEAVE");
            return dbFileRepository.save(dbFile);
        } catch (IOException ex) {
            throw new FileStorageException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }

    @Override
    public FileEntity getFile(long userId) {
        return dbFileRepository.findByUserIdAndCategory(userId, "PROFILE")
                .or(() -> {
                    // Fallback to searching all files for this user if no specific profile category
                    // found
                    // (for backward compatibility with files stored before category was added)
                    List<FileEntity> userFiles = dbFileRepository.findByUserId(userId);
                    return userFiles.stream().filter(f -> f.getCategory() == null || "PROFILE".equals(f.getCategory()))
                            .findFirst();
                })
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Oops! We couldn't find your profile picture!",
                        new FileNotFoundException("File not found for user " + userId)));
    }

    @Override
    public List<FileEntity> getAllFiles() {
        return dbFileRepository.findAll();
    }

    @Override
    public FileEntity getFileById(Long id) {
        return dbFileRepository.findById(id).orElseThrow(() -> new RuntimeException("File not found with id " + id));
    }
}
