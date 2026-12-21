package com.mission.simeg;

import java.sql.*;

public class DbCheck {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/data_simeg?useSSL=false&serverTimezone=UTC";
        String user = "root";
        String password = "root";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println(">>> Checking table 'equipe'...");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("DESCRIBE equipe")) {
                while (rs.next()) {
                    System.out.println("Field: " + rs.getString("Field") + " | Type: " + rs.getString("Type"));
                }
            }

            System.out.println("\n>>> Checking status values in 'equipe'...");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT id, nom, status FROM equipe")) {
                while (rs.next()) {
                    System.out.println("ID: " + rs.getLong("id") + " | Name: " + rs.getString("nom") + " | Status: [" + rs.getString("status") + "]");
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
