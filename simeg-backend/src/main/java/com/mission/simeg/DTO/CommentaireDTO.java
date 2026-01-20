package com.mission.simeg.DTO;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class CommentaireDTO {
    private Long id;
    private String text;
    private LocalDateTime createdAt;
    private AuthorDTO author;

    @Data
    @Builder
    public static class AuthorDTO {
        private Long id;
        private String nom;
        private String prenom;
        private String profileImage;
    }
}
