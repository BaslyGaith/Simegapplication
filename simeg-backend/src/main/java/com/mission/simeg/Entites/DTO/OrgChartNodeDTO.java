package com.mission.simeg.Entites.DTO;

import com.mission.simeg.Entites.Enum.TypeUser;
import java.util.ArrayList;
import java.util.List;

public class OrgChartNodeDTO {

    private Long id;
    private String nom;
    private String prenom;
    private String poste;
    private TypeUser type;
    private String profileImage;
    private String email;
    private Long supervisorId;
    private int subordinateCount;
    private String departement;
    private boolean status;

    private List<OrgChartNodeDTO> subordinates = new ArrayList<>();

    // Manual Boilerplate to fix build failure
    public OrgChartNodeDTO(Long id, String nom, String prenom, String poste, TypeUser type, String profileImage,
            String email, Long supervisorId, int subordinateCount, String departement, boolean status,
            List<OrgChartNodeDTO> subordinates) {
        this.id = id;
        this.nom = nom;
        this.prenom = prenom;
        this.poste = poste;
        this.type = type;
        this.profileImage = profileImage;
        this.email = email;
        this.supervisorId = supervisorId;
        this.subordinateCount = subordinateCount;
        this.departement = departement;
        this.status = status;
        this.subordinates = subordinates != null ? subordinates : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getPoste() {
        return poste;
    }

    public void setPoste(String poste) {
        this.poste = poste;
    }

    public TypeUser getType() {
        return type;
    }

    public void setType(TypeUser type) {
        this.type = type;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Long getSupervisorId() {
        return supervisorId;
    }

    public void setSupervisorId(Long supervisorId) {
        this.supervisorId = supervisorId;
    }

    public int getSubordinateCount() {
        return subordinateCount;
    }

    public void setSubordinateCount(int subordinateCount) {
        this.subordinateCount = subordinateCount;
    }

    public String getDepartement() {
        return departement;
    }

    public void setDepartement(String departement) {
        this.departement = departement;
    }

    public boolean isStatus() {
        return status;
    }

    public void setStatus(boolean status) {
        this.status = status;
    }

    public List<OrgChartNodeDTO> getSubordinates() {
        return subordinates;
    }

    public void setSubordinates(List<OrgChartNodeDTO> subordinates) {
        this.subordinates = subordinates;
    }

    public static OrgChartNodeDTOBuilder builder() {
        return new OrgChartNodeDTOBuilder();
    }

    public static class OrgChartNodeDTOBuilder {
        private Long id;
        private String nom;
        private String prenom;
        private String poste;
        private TypeUser type;
        private String profileImage;
        private String email;
        private Long supervisorId;
        private int subordinateCount;
        private String departement;
        private boolean status;
        private List<OrgChartNodeDTO> subordinates;

        OrgChartNodeDTOBuilder() {
        }

        public OrgChartNodeDTOBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public OrgChartNodeDTOBuilder nom(String nom) {
            this.nom = nom;
            return this;
        }

        public OrgChartNodeDTOBuilder prenom(String prenom) {
            this.prenom = prenom;
            return this;
        }

        public OrgChartNodeDTOBuilder poste(String poste) {
            this.poste = poste;
            return this;
        }

        public OrgChartNodeDTOBuilder type(TypeUser type) {
            this.type = type;
            return this;
        }

        public OrgChartNodeDTOBuilder profileImage(String profileImage) {
            this.profileImage = profileImage;
            return this;
        }

        public OrgChartNodeDTOBuilder email(String email) {
            this.email = email;
            return this;
        }

        public OrgChartNodeDTOBuilder supervisorId(Long supervisorId) {
            this.supervisorId = supervisorId;
            return this;
        }

        public OrgChartNodeDTOBuilder subordinateCount(int subordinateCount) {
            this.subordinateCount = subordinateCount;
            return this;
        }

        public OrgChartNodeDTOBuilder departement(String departement) {
            this.departement = departement;
            return this;
        }

        public OrgChartNodeDTOBuilder status(boolean status) {
            this.status = status;
            return this;
        }

        public OrgChartNodeDTOBuilder subordinates(List<OrgChartNodeDTO> subordinates) {
            this.subordinates = subordinates;
            return this;
        }

        public OrgChartNodeDTO build() {
            return new OrgChartNodeDTO(id, nom, prenom, poste, type, profileImage, email, supervisorId,
                    subordinateCount, departement, status, subordinates);
        }

        public String toString() {
            return "OrgChartNodeDTO.OrgChartNodeDTOBuilder(id=" + this.id + ", nom=" + this.nom + ", prenom="
                    + this.prenom + ", poste=" + this.poste + ", type=" + this.type + ", profileImage="
                    + this.profileImage + ", email=" + this.email + ", supervisorId=" + this.supervisorId
                    + ", subordinateCount=" + this.subordinateCount + ", departement=" + this.departement + ", status="
                    + this.status + ", subordinates=" + this.subordinates + ")";
        }
    }
}
