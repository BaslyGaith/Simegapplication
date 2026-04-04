package com.mission.simeg.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

// WebSocket/STOMP disabled for stable demo — was used for real-time chat and notifications
// To re-enable: add @EnableWebSocketMessageBroker above @Configuration
@Configuration
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Disabled — no WebSocket broker active
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Disabled — no STOMP endpoint registered
    }
}
