package com.mission.simeg.Services;
import com.mission.simeg.Entites.Message;
import com.mission.simeg.Entites.Utilisateur;

import java.io.IOException;
import java.util.List;
import java.util.Map;

public interface EmailService {
    void sendSimpleEmail(String to, String subject, String text);
    void sendWelcomeEmail(Utilisateur user);
    void sendPasswordResetEmail(String to, String resetLink);
    List<Message> getAllMessages();
    Message saveMessage(Message message);
    List<Message> getMessagesByUserIds(Long senderId, Long receiverId);

    Message sendMessage(Long senderId, Long receiverId, String content);
}
