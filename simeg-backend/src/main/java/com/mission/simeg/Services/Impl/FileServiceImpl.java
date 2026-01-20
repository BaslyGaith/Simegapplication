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
        Optional<FileEntity> fileUser = dbFileRepository.findByUserId(userId);
        fileUser.ifPresent(dbFileRepository::delete);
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
            return dbFileRepository.save(dbFile);
        } catch (IOException ex) {
            throw new FileStorageException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }

    @Override
    public FileEntity getFile(long userId) {
        return dbFileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Oops! We couldn't find your profile picture, but we're working to bring it back soon! Stay tuned!",
                        new FileNotFoundException("File not found with id " + userId)));
    }

    @Override
    public List<FileEntity> getAllFiles() {
        return dbFileRepository.findAll();
    }

}
