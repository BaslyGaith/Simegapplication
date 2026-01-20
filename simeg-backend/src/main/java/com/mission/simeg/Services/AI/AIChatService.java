package com.mission.simeg.Services.AI;

import com.mission.simeg.DTO.AIChatRequest;
import com.mission.simeg.DTO.AIChatResponse;

public interface AIChatService {
    AIChatResponse generateResponse(AIChatRequest request, Long userId);
}
