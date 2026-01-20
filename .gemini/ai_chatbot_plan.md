# Implementation Plan: SIMEG Smart AI Assistant (SIMEG-GPT)

This plan outlines the creation of a powerful, 3-level AI Chatbot capable of data analysis, interactive Q&A, and proactive task execution across the SIMEG ERP/Management system.

## Phase 1: AI Brain & Backend Foundation
*   **API Integration:** Integrate Google Gemini 1.5 Flash (via REST) as the core engine.
*   **Security & Context:** Implement a `ContextManager` to fetch real-time data based on the logged-in user's role (Manager vs. Employee).
*   **Smart Endpoint:** Create `/api/ai/chat` for seamless frontend communication.

## Phase 2: Data Intelligence (Analytical Power)
*   **Cross-Module Analysis:** The AI will have read-access to:
    *   **Project Module:** Status, deadlines, and team velocity.
    *   **Financial Module:** Budget consumption, daily rates, and profitability (Role-restricted).
    *   **RH Module:** Leave balances, team headcount, and performance scores.
*   **Prompt Engineering:** Design a system prompt that gives the AI "ERP Consciousness"—it will understand that a "Tache" belongs to a "Projet" and impacts the "Budget".

## Phase 3: Actionable AI (The Power of Execution)
*   **Function Calling:** Enable the AI to *perform* actions via natural language:
    *   *"Schedule a meeting task for Tuesday about the new budget."* (Calls `TacheService.create`)
    *   *"Update the status of my urgent task to 'Done'."* (Calls `TacheService.updateStatus`)
    *   *"Draft a leave request for next Friday."* (Pre-fills the leave form)

## Phase 4: Premium UI/UX Experience
*   **Floating Chat Bubble:** A non-intrusive, stylish floating widget in the Dashboard.
*   **Design Language:** Glassmorphism, smooth Angular animations, and dark mode compatibility.
*   **Smart Suggestions:** Quick buttons like *"Analyze my workload"*, *"View project risks"*, or *"My leave summary"*.

## Phase 5: Testing & Fine-Tuning
*   **Scenario Testing:** Verify accurate data reporting for different user types.
*   **Safety Rails:** Ensure the AI cannot modify financial data without explicit user confirmation.
