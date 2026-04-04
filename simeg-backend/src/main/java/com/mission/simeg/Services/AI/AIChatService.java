package com.mission.simeg.Services.AI;

import com.mission.simeg.DTO.AIChatRequest;
import com.mission.simeg.DTO.AIChatResponse;
import com.mission.simeg.DTO.AITaskSuggestionRequest;

public interface AIChatService {
    AIChatResponse generateResponse(AIChatRequest request, Long userId);
}
