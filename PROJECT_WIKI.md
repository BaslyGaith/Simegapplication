# 🚀 SIMEG ERP - Project Wiki & Documentation

Welcome to the official documentation for **SIMEG ERP**, a premium, high-performance Enterprise Resource Planning system designed for modern engineering and project-driven organizations.

---

## 📋 Table of Contents
    1. [System Overview](#-system-overview)
    2. [Core Architecture](#-core-architecture)
3. [Key Modules & Features](#-key-modules--features)
4. [Technology Stack](#-technology-stack)
5. [Key Design Principles](#-key-design-principles)
6. [AI Capabilities](#-ai-capabilities)

---

## 🏛️ System Overview
**SIMEG ERP** is a comprehensive platform built to streamline project management, human resources, and financial tracking. It provides a "single source of truth" for the entire company, enabling real-time collaboration and data-driven decision-making.

---

## 🏗️ Core Architecture
The application follows a modern decoupled architecture:
- **Backend**: A robust **Spring Boot 3.x** RESTful API serving as the brain of the system. It handles business logic, security (JWT), database interactions via JPA, and real-time messaging via WebSockets.
- **Frontend**: A high-performance **Angular 17** SPA (Single Page Application) built with a custom design system focusing on "Premium Aesthetics" and user experience.

---

## 💎 Key Modules & Features

### 1. Advanced Project Management
- **Task Board**: A Trello-style board for dragging and tracking task status.
- **Custom Gantt Chart**: Built from scratch (no external dependencies) to provide:
    - Monthly/Daily grouping.
    - Status-based color coding (Blue: Open, Orange: In Progress, Green: Resolved).
    - Inline assignee visibility.
    - Excel/CSV export functionality.
- **Subtask System**: Granular task breakdown with progress tracking.

### 2. Human Resources (HRM)
- **Leave Management**: Automated workflow for requesting, approving, and tracking employee leaves.
- **Performance Tracking**: KPI-based performance monitoring and feedback 360°.
- **Organization Chart**: Dynamic visualization of the company hierarchy.

### 3. Financial Intelligence
- **Revenue & Expense Tracking**: Detailed logging of financial movements.
- **Pricing Models**: Support for 'Time & Material' and 'Fixed Price' task billing.
- **WorkLogs**: Precise timesheet management linked to project costs.

### 4. Communication & Notifications
- **Real-time Notifications**: Instant alerts (WebSockets) for task assignments, mentions, and project updates.
- **Internal Chat**: Secure, real-time messaging between team members with profile picture integration.
- **Global Support**: Dedicated module for internal support requests and ticketing.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Angular 17+, RxJS, CSS3 (Custom), Angular Material |
| **Backend** | Java 17+, Spring Boot, Spring Security (JWT), Spring Data JPA |
| **Database** | MySQL / PostgreSQL |
| **Messaging** | WebSockets (STOMP / SockJS) |
| **AI** | Google Gemini API integration |
| **APIs** | RESTful Architecture |

---

## 🎨 Key Design Principles
- **Aesthetics**: Premium "Glassmorphism" effects, smooth gradients, and modern typography (Outfit/Inter).
- **Dark Mode**: Comprehensive native support for dark and light themes.
- **Responsiveness**: Fully optimized for desktops and tablets.
- **UX**: Micro-animations and real-time state updates for a "living" application feel.

---

## 🤖 AI Capabilities (SIMEG AI)
The system is integrated with the **Google Gemini API** to provide an intelligent ERP assistant:
- **Context Awareness**: The AI understands your current projects, tasks, and leave status.
- **Analytics**: Ask for project summaries or financial projections.
- **Command Support**: The AI can guide you through the application, explaining features like the Gantt export or status colors.
- **Bilingual**: Seamlessly switches between English and French.

---

*Document generated on: 2026-01-01*
