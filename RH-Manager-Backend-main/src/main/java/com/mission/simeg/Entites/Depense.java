package com.mission.simeg.Entites;

import com.mission.simeg.Entites.Enum.DepenseStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
@EqualsAndHashCode
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Depense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    long id;

    String description;
    double amount;
    LocalDate date;

    @Enumerated(EnumType.STRING)
    DepenseStatus status;

    String comment; // For rejection reason or extra info

    @ManyToOne
    Utilisateur employee;

    // Manual Getters and Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public DepenseStatus getStatus() {
        return status;
    }

    public void setStatus(DepenseStatus status) {
        this.status = status;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public Utilisateur getEmployee() {
        return employee;
    }

    public void setEmployee(Utilisateur employee) {
        this.employee = employee;
    }
}
