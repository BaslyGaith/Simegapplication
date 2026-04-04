package com.mission.simeg.Services.Impl;

import com.mission.simeg.Entites.Message;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Repositories.MessageRepository;
import com.mission.simeg.Repositories.UtilisateurRepository;
import com.mission.simeg.Services.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.util.Date;
import java.util.List;

@Service
public class EmailServiceImpl implements EmailService {
    @Autowired(required = false)
    private JavaMailSender emailSender;

    private final MessageRepository messageRepository;
    private final UtilisateurRepository utilisateurRepository;

    public EmailServiceImpl(MessageRepository messageRepository, UtilisateurRepository utilisateurRepository) {
        this.messageRepository = messageRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    public void sendSimpleEmail(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        emailSender.send(message);
    }

    @Override
    public void sendWelcomeEmail(Utilisateur user) {
        if (emailSender == null) {
            System.err.println("Email service disabled: JavaMailSender not configured.");
            return;
        }

        MimeMessage message = emailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED,
                    "UTF-8");

            helper.setTo(user.getEmail());
            helper.setSubject("Welcome to SIMEG - Your Account is Ready");

            String emailTemplate = "<!DOCTYPE html>\n" +
                    "<html lang=\"en\">\n" +
                    "<head>\n" +
                    "    <meta charset=\"UTF-8\">\n" +
                    "    <title>Welcome to SIMEG Portal</title>\n" +
                    "    <style>\n" +
                    "        .container {\n" +
                    "            font-family: Arial, sans-serif;\n" +
                    "            padding: 20px;\n" +
                    "            background-color: #f9f9f9;\n" +
                    "            color: #333;\n" +
                    "            border: 1px solid #ddd;\n" +
                    "            border-radius: 5px;\n" +
                    "            max-width: 600px;\n" +
                    "            margin: auto;\n" +
                    "        }\n" +
                    "        h2 {\n" +
                    "            color: #E21F26;\n" + // Vermeg Red
                    "        }\n" +
                    "        .info {\n" +
                    "            font-size: 14px;\n" +
                    "            line-height: 1.5;\n" +
                    "        }\n" +
                    "        .highlight {\n" +
                    "            font-weight: bold;\n" +
                    "            color: #E21F26;\n" +
                    "        }\n" +
                    "    </style>\n" +
                    "</head>\n" +
                    "<body>\n" +
                    "    <div class=\"container\">\n" +
                    "        <h2>Welcome to SIMEG!</h2>\n" +
                    "        <p>Hello {{username}},</p>\n" +
                    "        <p class=\"info\">\n" +
                    "            Your SIMEG account has been successfully created. We're excited to have you onboard and look forward to helping you manage your tasks and evaluations effectively.\n"
                    +
                    "        </p>\n" +
                    "        <p class=\"info\">\n" +
                    "            <strong>Username:</strong> {{email}}\n" +
                    "            <br>\n" +
                    "            <strong>Registration Date:</strong> {{date}}\n" +
                    "        </p>\n" +
                    "        <p class=\"info\">\n" +
                    "            Start by visiting your Dashboard to explore the features available to you.\n"
                    +
                    "        </p>\n" +
                    "        <p>Best regards,<br>The SIMEG Team</p>\n" +
                    "    </div>\n" +
                    "</body>\n" +
                    "</html>";

            Date currentDate = new Date();
            SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm");
            String formattedDate = dateFormat.format(currentDate);

            emailTemplate = emailTemplate.replace("{{date}}", formattedDate);
            emailTemplate = emailTemplate.replace("{{email}}", user.getEmail());
            emailTemplate = emailTemplate.replace("{{username}}", user.getPrenom() + " " + user.getNom());

            helper.setText(emailTemplate, true);
            emailSender.send(message);
            System.out.println("Welcome email sent to: " + user.getEmail());
        } catch (MessagingException e) {
            System.err.println("Failed to send welcome email to " + user.getEmail() + ": " + e.getMessage());
        } catch (Exception e) {
            System.err.println("Internal error sending email: " + e.getMessage());
        }
    }

    @Override
    public Message saveMessage(Message message) {
        Utilisateur sender = utilisateurRepository.findById(message.getSender().getId())
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        Utilisateur receiver = utilisateurRepository.findById(message.getReceiver().getId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));
        message.setSender(sender);
        message.setReceiver(receiver);
        return messageRepository.save(message);
    }

    @Override
    public List<Message> getAllMessages() {
        return messageRepository.findAll();
    }

    @Override
    public List<Message> getMessagesByUserIds(Long senderId, Long receiverId) {
        return messageRepository.findConversationBetweenUsers(senderId, receiverId);
    }

    @Override
    public Message sendMessage(Long senderId, Long receiverId, String content) {
        Utilisateur sender = utilisateurRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        Utilisateur receiver = utilisateurRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content);
        message.setTimestamp(System.currentTimeMillis());

        return messageRepository.save(message);
    }
}
