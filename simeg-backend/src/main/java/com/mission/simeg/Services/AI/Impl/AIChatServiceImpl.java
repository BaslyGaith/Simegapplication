package com.mission.simeg.Services.AI.Impl;

import com.mission.simeg.DTO.AIChatRequest;
import com.mission.simeg.DTO.AIChatResponse;
import com.mission.simeg.Entites.Projet;
import com.mission.simeg.Entites.Tache;
import com.mission.simeg.Entites.Utilisateur;
import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Entites.Evaluation;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Services.AI.AIChatService;
import com.mission.simeg.Services.Projet.ProjetService;
import com.mission.simeg.Services.Projet.TacheService;
import com.mission.simeg.Services.LeaveRequestService;
import com.mission.simeg.Services.EvaluationService;
import com.mission.simeg.Repositories.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIChatServiceImpl implements AIChatService {

    private final TacheService tacheService;
    private final ProjetService projetService;
    private final LeaveRequestService leaveRequestService;
    private final EvaluationService evaluationService;
    private final UtilisateurRepository utilisateurRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.api.key:REPLACE_WITH_YOUR_KEY}")
    private String apiKey;

    @Value("${ai.api.url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    @Value("${ai.model:gpt-4o-mini}")
    private String modelName;

    @Override
    public AIChatResponse generateResponse(AIChatRequest request, Long userId) {
        log.info(">>> ENTRY: generateResponse using OpenAI-compatible API for user: {} | Message: {}", userId,
                request.getMessage());
        Utilisateur user = utilisateurRepository.findById(userId).orElseThrow();

        // 1. Build Comprehensive Context
        String context = buildUserContext(user);

        // 2. Prepare Payload (OpenAI Format)
        Map<String, Object> payload = prepareOpenAiPayload(request, context, user);

        try {
            // 3. Call API
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            org.springframework.http.HttpEntity<Map<String, Object>> entity = new org.springframework.http.HttpEntity<>(
                    payload, headers);
            Map<String, Object> response = restTemplate.postForObject(apiUrl, entity, Map.class);

            // 4. Parse Response
            return parseOpenAiResponse(response);

        } catch (Exception e) {
            log.error("AI API Error: {}. Type: {}. Cause: {}. Switching to SIMEG Smart Simulator.",
                    e.getMessage(), e.getClass().getName(), e.getCause());
            return generateSimulatedResponse(request, context, user);
        }
    }



    private Map<String, Object> prepareOpenAiPayload(AIChatRequest request, String context, Utilisateur user) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("model", modelName);

        List<Map<String, String>> messages = new ArrayList<>();

        String systemPrompt = "You are SIMEG AI, the elite intelligent ERP assistant for SIMEG. " +
                "Capabilities: Real-time project diagnostics, task prioritization, HR/Leave tracking, Financial analysis, and Gantt chart reporting. "
                +
                "\n\n--- CRITICAL RAG CONTEXT (DATABASE DATA) ---\n" + context + "\n" +
                "\n--- OPERATIONAL GUIDELINES ---\n" +
                "1. LANGUAGE: Detect the user's language. If they speak French, reply in French. Otherwise, default to English.\n"
                +
                "2. PRECISION: Use the provided BALANCES exactly as they are defined. NEVER confuse Annual Leave with Sick Leave.\n"
                +
                "3. ROLES & PERMISSIONS:\n" +
                "   - ADMINISTRATEUR/RH: You have a global view. You can confirm total employee counts and company-wide project health.\n"
                +
                "   - MANAGER: Focus on their N-1 (subordinates) performance and specific team workloads provided in the context.\n"
                +
                "   - EMPLOYE/USER: Focus exclusively on their specific tasks and their personal leave balances.\n" +
                "4. GANTT CHART: Remind users they can filter by month and that colors represent status: Blue (New), Orange (Doing), Green (Done).\n"
                +
                "5. ACTIONS: If the user asks about tasks, mention they can click 'View My Tasks'. If about leaves, mention 'Manage Leaves'.\n"
                +
                "6. TONALITY: Helpful, professional, and data-driven.";

        messages.add(Map.of("role", "system", "content", systemPrompt));

        if (request.getHistory() != null) {
            for (AIChatRequest.ChatMessage msg : request.getHistory()) {
                messages.add(Map.of("role", msg.getRole().equals("model") ? "assistant" : "user", "content",
                        msg.getContent()));
            }
        }

        messages.add(Map.of("role", "user", "content", request.getMessage()));
        payload.put("messages", messages);
        payload.put("temperature", 0.7);

        return payload;
    }

    private AIChatResponse parseOpenAiResponse(Map<String, Object> response) {
        try {
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            String text = (String) message.get("content");

            List<AIChatResponse.AIAction> actions = new ArrayList<>();
            String lowerText = text.toLowerCase();
            if (lowerText.contains("tâche") || lowerText.contains("task")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("Voir mes tâches").build());
            }
            if (lowerText.contains("congé") || lowerText.contains("leave")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_LEAVES").label("Mes congés").build());
            }
            if (lowerText.contains("stat") || lowerText.contains("analyt")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_STATS").label("Analytics Hub").build());
            }
            if (lowerText.contains("financ") || lowerText.contains("argent") || lowerText.contains("salaire")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_FINANCE").label("Gestion Financière").build());
            }
            if (lowerText.contains("org") || lowerText.contains("hiérar")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_ORG").label("Organigramme").build());
            }
            if (lowerText.contains("performance") || lowerText.contains("kpi")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_PERFORMANCE").label("Performances").build());
            }
            if (lowerText.contains("rh") || lowerText.contains("ressource humaine")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_HR").label("HR Admin").build());
            }
            if (lowerText.contains("calendrier") || lowerText.contains("calendar")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_CALENDAR").label("Calendrier").build());
            }

            return AIChatResponse.builder()
                    .response(text)
                    .suggestedActions(actions)
                    .build();
        } catch (Exception e) {
            log.error("Error parsing OpenAI response", e);
            return AIChatResponse.builder()
                    .response("Une erreur est survenue lors de l'analyse de la réponse IA.")
                    .suggestedActions(new ArrayList<>())
                    .build();
        }
    }

    private AIChatResponse generateSimulatedResponse(AIChatRequest request, String context, Utilisateur user) {
        String msg = request.getMessage().toLowerCase();
        StringBuilder res = new StringBuilder();
        List<AIChatResponse.AIAction> actions = new ArrayList<>();

        // Language detection
        boolean isFrench = msg.contains("tâche") || msg.contains("congé") || msg.contains("solde")
                || msg.contains("aide") || msg.contains("bonjour") || msg.contains("maladie")
                || msg.contains("projet") || msg.contains("gantt");

        // 1. Leave Logic
        if (msg.contains("leave") || msg.contains("congé") || msg.contains("solde") || msg.contains("sick")
                || msg.contains("maladie")) {
            Utilisateur target = user;
            boolean isSick = msg.contains("sick") || msg.contains("maladie") || msg.contains("santé");

            // Check if user is asking about someone else (for HR/Managers)
            if (utilisateurRepository != null && (user.getType() == TypeUser.RH || user.getType() == TypeUser.MANAGER
                    || user.getType() == TypeUser.ADMINISTRATEUR)) {
                List<Utilisateur> allUsers = utilisateurRepository.findAll();
                for (Utilisateur u : allUsers) {
                    String fullName = (u.getPrenom() + " " + u.getNom()).toLowerCase();
                    if (msg.contains(fullName) || (msg.contains(u.getNom().toLowerCase()) && u.getNom().length() > 2)) {
                        target = u;
                        break;
                    }
                }
            }

            double balance = isSick ? target.getSickLeaveBalance() : target.getAnnualLeaveBalance();
            String typeStr = isFrench ? (isSick ? "congés maladie" : "congés annuels")
                    : (isSick ? "sick leave" : "annual leave");

            if (isFrench) {
                res.append("Le solde de **").append(typeStr).append("** pour **").append(target.getPrenom())
                        .append(" ").append(target.getNom()).append("** est de **").append(balance)
                        .append(" jours**. ");
                if (isSick)
                    res.append("\n\n**Note :** Un certificat médical PDF est obligatoire pour valider cette absence.");
            } else {
                res.append("The **").append(typeStr).append("** balance for **").append(target.getPrenom())
                        .append(" ").append(target.getNom()).append("** is **").append(balance).append(" days**. ");
                if (isSick)
                    res.append("\n\n**Note:** A PDF certificate is now mandatory for SICK leaves.");
            }
            actions.add(AIChatResponse.AIAction.builder().type("VIEW_LEAVES").label("Manage Leaves").build());
        }
        // 2. Task/Project greetings
        else if (msg.contains("task") || msg.contains("tâche") || msg.contains("project") || msg.contains("projet")) {
            if (isFrench) {
                res.append("Vous avez des activités en cours dans le système. Consultez le module correspondant.");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("Voir mes tâches").build());
            } else {
                res.append("You have active items pending in the system. Please check the relevant module.");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("View My Tasks").build());
            }
        } else {
            if (isFrench) {
                res.append("Bonjour ").append(user.getPrenom())
                        .append(" ! Je suis l'IA de SIMEG. Posez-moi une question sur vos congés ou vos tâches.");
            } else {
                res.append("Hello ").append(user.getPrenom())
                        .append("! I am SIMEG AI. Ask me about your leaves or active tasks.");
            }
        }

        String simulationNote = isFrench ? "\n\n(Note: Assistant SIMEG Smart Simulation)"
                : "\n\n(Note: SIMEG Smart AI Simulation)";
        return AIChatResponse.builder()
                .response(res.toString() + simulationNote)
                .suggestedActions(actions)
                .build();
    }

    private String buildUserContext(Utilisateur user) {
        StringBuilder sb = new StringBuilder();
        sb.append("--- USER IDENTITY ---\n");
        sb.append("User: ").append(user.getPrenom()).append(" ").append(user.getNom())
                .append(" | ID: ").append(user.getId())
                .append(" | Role: ").append(user.getType())
                .append(" | Post: ").append(user.getPoste()).append("\n");

        sb.append("\n--- PERSONAL LEAVE BALANCES (CRITICAL) ---\n");
        sb.append("- ANNUAL LEAVE BALANCE: ").append(user.getAnnualLeaveBalance()).append(" days\n");
        sb.append("- SICK LEAVE BALANCE: ").append(user.getSickLeaveBalance()).append(" days\n");

        if (tacheService != null) {
            List<Tache> myTasks = tacheService.getTasksByUserId(user.getId());
            long active = myTasks.stream()
                    .filter(t -> t.getStatus() != null && !"RESOLVED".equalsIgnoreCase(t.getStatus().name())).count();
            sb.append("Personal Workload: ").append(active).append(" active tasks.\n");
        }

        // ROLE-BASED DATA EXPANSION (RAG)
        if (user.getType() == TypeUser.MANAGER || user.getType() == TypeUser.DIRECTOR) {
            sb.append("\n--- TEAM OVERVIEW (N-1) ---\n");
            List<Utilisateur> subordinates = user.getSubordinates();
            if (subordinates != null && !subordinates.isEmpty()) {
                sb.append("You manage ").append(subordinates.size()).append(" employees:\n");
                for (Utilisateur sub : subordinates) {
                    sb.append("- ").append(sub.getPrenom()).append(" ").append(sub.getNom())
                            .append(" (").append(sub.getPoste()).append("): ")
                            .append(sub.isStatus() ? "ONLINE" : "OFFLINE")
                            .append(" | Annual Leave: ").append(sub.getAnnualLeaveBalance()).append(" days\n");
                }
            } else {
                sb.append("No direct subordinates found in hierarchy.\n");
            }
        }

        if (user.getType() == TypeUser.RH || user.getType() == TypeUser.ADMINISTRATEUR
                || user.getType() == TypeUser.DIRECTOR) {
            sb.append("\n--- GLOBAL SYSTEM METRICS (HR/ADMIN) ---\n");
            long totalUsers = utilisateurRepository.count();
            sb.append("Total Employees: ").append(totalUsers).append("\n");

            if (projetService != null) {
                List<Projet> allProjets = projetService.getAllProjet();
                sb.append("Total Projects: ").append(allProjets.size()).append("\n");
            }

            if (leaveRequestService != null) {
                // Approximate pending count if method exists, else general note
                sb.append("Privilege: You can process all pending Leave Requests and view full financial reports.\n");
            }
        }

        if (projetService != null) {
            List<Projet> myProjects = projetService.getProjectsByUserId(user.getId());
            if (!myProjects.isEmpty()) {
                sb.append("\n--- YOUR PROJECTS ---\n");
                sb.append(myProjects.stream().limit(5).map(Projet::getProjectName).collect(Collectors.joining(", ")))
                        .append("\n");
            }
        }

        if (evaluationService != null) {
            sb.append("\n--- PERFORMANCE ---\n");
            List<Evaluation> evals = evaluationService.getByEmployee(user.getId());
            if (evals != null && !evals.isEmpty()) {
                double avg = evals.stream()
                        .filter(e -> e.getScoreGlobal() != null)
                        .mapToDouble(Evaluation::getScoreGlobal)
                        .average().orElse(0.0);
                sb.append("Your Average Rating: ").append(String.format("%.2f", avg)).append("/5\n");
            }
        }

        return sb.toString();
    }
}
