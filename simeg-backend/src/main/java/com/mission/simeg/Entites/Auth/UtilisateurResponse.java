package com.mission.simeg.Entites.Auth;

import com.mission.simeg.Entites.Enum.TypeUser;

public record UtilisateurResponse(
                Long id,
                String nom,
                String prenom,
                String email,
                String password,
                String poste,
                String departement,
                String phone,
                boolean status,
                TypeUser type,
                String profileImage,
                Double annualLeaveBalance,
                Double sickLeaveBalance) {
}
