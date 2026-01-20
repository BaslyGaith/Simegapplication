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

    @Value("${gemini.api.key:REPLACE_WITH_YOUR_GEMINI_KEY}")
    private String apiKey;

    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=";

    @Override
    public AIChatResponse generateResponse(AIChatRequest request, Long userId) {
        log.info(">>> ENTRY: generateResponse for user: {} | Message: {}", userId, request.getMessage());
        Utilisateur user = utilisateurRepository.findById(userId).orElseThrow();

        // 1. Build Comprehensive Context
        String context = buildUserContext(user);

        // 2. Prepare Payload for Gemini
        Map<String, Object> payload = prepareGeminiPayload(request, context, user);

        try {
            // 3. Call Gemini
            Map<String, Object> response = restTemplate.postForObject(GEMINI_API_URL + apiKey, payload, Map.class);

            // 4. Parse Response
            return parseGeminiResponse(response);

        } catch (Exception e) {
            log.warn("Gemini API not available (Key missing?): {}. Switching to SIMEG Smart Simulator.",
                    e.getMessage());
            // Fallback: Smart Simulator using the context we already built
            return generateSimulatedResponse(request, context, user);
        }
    }

    private AIChatResponse generateSimulatedResponse(AIChatRequest request, String context, Utilisateur user) {
        String msg = request.getMessage().toLowerCase();
        StringBuilder res = new StringBuilder();
        List<AIChatResponse.AIAction> actions = new ArrayList<>();

        boolean isFrench = msg.contains("tâche") || msg.contains("congé") || msg.contains("solde")
                || msg.contains("aide") || msg.contains("bonjour") || msg.contains("salut");

        if (msg.contains("tâche") || msg.contains("task")) {
            if (isFrench) {
                res.append("D'après mes analyses, vous avez plusieurs tâches actives. ");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("Voir mes tâches").build());
            } else {
                res.append("According to my analysis, you have several active tasks. ");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("View My Tasks").build());
            }
        } else if (msg.contains("congé") || msg.contains("leave") || msg.contains("solde")) {
            if (isFrench) {
                res.append("Votre solde de congés est de ").append(user.getAnnualLeaveBalance()).append(" jours. ");
                res.append("\n**Note :** Justificatif PDF obligatoire pour les maladies.");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_LEAVES").label("Mes congés").build());
            } else {
                res.append("Your leave balance is ").append(user.getAnnualLeaveBalance()).append(" days. ");
                res.append("\n**Note:** A PDF certificate is now mandatory for SICK leaves.");
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_LEAVES").label("My Leaves").build());
            }
        } else if (msg.contains("guide") || msg.contains("fonctionnalité") || msg.contains("help")
                || msg.contains("aide")) {
            if (isFrench) {
                res.append("Bienvenue sur SIMEG ! Voici les modules principaux :\n");
                res.append("1. **Projets/Tâches** | 2. **RH** | 3. **Finance**.");
                actions.add(AIChatResponse.AIAction.builder().type("GUIDE_ME").label("Lancer le guide").build());
            } else {
                res.append("Welcome to SIMEG! Here are the main modules:\n");
                res.append("1. **Projects/Tasks** | 2. **HR** | 3. **Finance**.");
                actions.add(AIChatResponse.AIAction.builder().type("GUIDE_ME").label("Start Guide").build());
            }
        } else if (msg.contains("bonjour") || msg.contains("salut") || msg.contains("hello") || msg.contains("hi")) {
            res.append("Hello ").append(user.getPrenom()).append(
                    "! I am SIMEG AI, your dedicated assistant. I can help with projects, tasks or leaves. (Français supporté !)");
            actions.add(AIChatResponse.AIAction.builder().type("HELP").label("Help / Aide").build());
        } else {
            if (isFrench) {
                res.append("Je suis un assistant dédié à SIMEG. Posez-moi une question sur vos projets ou congés !");
            } else {
                res.append(
                        "I am a dedicated SIMEG assistant. Please ask me about your projects, tasks or leave balance!");
            }
        }

        String note = isFrench ? "\n\n(Note: Assistant SIMEG Smart)" : "\n\n(Note: SIMEG Smart AI)";
        return AIChatResponse.builder()
                .response(res.toString() + note)
                .suggestedActions(actions)
                .build();
    }

    private String buildUserContext(Utilisateur user) {
        StringBuilder sb = new StringBuilder();
        sb.append("Current User: ").append(user.getPrenom()).append(" ").append(user.getNom()).append(" (Role: ")
                .append(user.getType()).append(")\n");
        sb.append("Job Post: ").append(user.getPoste()).append("\n");

        // Tasks
        List<Tache> myTasks = tacheService.getTasksByUserId(user.getId());
        sb.append("Your Active Tasks: ").append(myTasks.stream()
                .filter(t -> t.getStatus() != null && !"DONE".equalsIgnoreCase(t.getStatus().name())
                        && !"RESOLVED".equalsIgnoreCase(t.getStatus().name()))
                .limit(10)
                .map(t -> t.getNom() + " (Status: " + t.getStatus() + ", Priority: " + t.getPriority() + ")")
                .collect(Collectors.joining(", "))).append("\n");

        // Projects
        List<Projet> myProjects = projetService.getProjectsByUserId(user.getId());
        sb.append("Your Projects: ").append(myProjects.stream()
                .limit(5)
                .map(p -> p.getProjectName())
                .collect(Collectors.joining(", "))).append("\n");

        // Leaves
        sb.append("Leave Balances: Annual: ").append(user.getAnnualLeaveBalance())
                .append(" days, Sick: ").append(user.getSickLeaveBalance()).append(" days.\n");

        List<LeaveRequest> myLeaves = leaveRequestService.getRequestsByRequester(user.getId());
        sb.append("Recent Leave: ").append(myLeaves.stream()
                .limit(2)
                .map(l -> l.getStartDate() + " (" + l.getStatus() + ")")
                .collect(Collectors.joining(", "))).append("\n");

        // Advanced Context
        if (user.getType() == TypeUser.ADMINISTRATEUR || user.getType() == TypeUser.MANAGER
                || user.getType() == TypeUser.DIRECTOR) {
            sb.append("\n--- Privileged Access ---\n");
            sb.append("You can evaluate others and view team progress.\n");
        }

        return sb.toString();
    }

    private Map<String, Object> prepareGeminiPayload(AIChatRequest request, String context, Utilisateur user) {
        Map<String, Object> payload = new HashMap<>();
        List<Map<String, Object>> contents = new ArrayList<>();

        String systemInstruction = "You are SIMEG AI, the intelligent ERP assistant for SIMEG. " +
                "Capabilities: Project analysis, task management, HR tracking, finance, and Gantt chart reporting. " +
                "\nUSER CONTEXT:\n" + context + "\n" +
                "\nGUIDELINES:\n" +
                "1. Always respond in English by default unless the user speaks French.\n" +
                "2. You are bilingual (English/French). If the user asks in French, reply in French.\n" +
                "3. Use context data to give precise answers and suggest actions.\n" +
                "4. Be professional and efficient.\n" +
                "5. GANTT CHART INFO: The Gantt chart now supports status-based colors: Blue (Open), Orange (In Progress), Green (Resolved/Done). "
                +
                "Users can filter the Gantt by month and export it to Excel/CSV. Assignees are visible directly on the task bars.";

        Map<String, Object> systemPart = new HashMap<>();
        systemPart.put("text", systemInstruction);
        Map<String, Object> systemContent = new HashMap<>();
        systemContent.put("role", "user");
        systemContent.put("parts", List.of(systemPart));
        contents.add(systemContent);

        Map<String, Object> modelAck = new HashMap<>();
        modelAck.put("role", "model");
        modelAck.put("parts",
                List.of(Map.of("text", "I am SIMEG AI. How can I assist you, " + user.getPrenom() + "?")));
        contents.add(modelAck);

        if (request.getHistory() != null) {
            for (AIChatRequest.ChatMessage msg : request.getHistory()) {
                Map<String, Object> contentMsg = new HashMap<>();
                contentMsg.put("role", msg.getRole());
                contentMsg.put("parts", List.of(Map.of("text", msg.getContent())));
                contents.add(contentMsg);
            }
        }

        Map<String, Object> userMsg = new HashMap<>();
        userMsg.put("role", "user");
        userMsg.put("parts", List.of(Map.of("text", request.getMessage())));
        contents.add(userMsg);

        payload.put("contents", contents);

        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", 0.4);
        generationConfig.put("maxOutputTokens", 1024);
        payload.put("generationConfig", generationConfig);

        return payload;
    }

    private AIChatResponse parseGeminiResponse(Map<String, Object> response) {
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            String text = (String) parts.get(0).get("text");

            List<AIChatResponse.AIAction> actions = new ArrayList<>();
            String lowerText = text.toLowerCase();
            if (lowerText.contains("tâche") || lowerText.contains("task")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_TASKS").label("Voir mes tâches").build());
            }
            if (lowerText.contains("congé") || lowerText.contains("leave")) {
                actions.add(AIChatResponse.AIAction.builder().type("VIEW_LEAVES").label("Mes congés").build());
            }

            return AIChatResponse.builder()
                    .response(text)
                    .suggestedActions(actions)
                    .build();
        } catch (Exception e) {
            log.error("Error parsing Gemini response", e);
            return AIChatResponse.builder()
                    .response("Une erreur est survenue lors de l'analyse de la réponse.")
                    .suggestedActions(new ArrayList<>())
                    .build();
        }
    }
}
