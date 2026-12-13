# BITSY — Agentic AI Productivity Assistant

BITSY is a learning reconstruction of a conversational productivity assistant originally described as a Microsoft AI Hackathon 2024 project.

The available project description says BITSY combined a ReactJS interface, a Python backend, MongoDB, OpenAI APIs, and Google APIs to support conversational productivity workflows such as task scheduling, email management, and calendar integration.

> **Reconstruction note:** The original source code is not currently available. This repository is a clean-room reference implementation designed to make the architecture understandable, testable, and defensible. Implementation details added here must not be represented as verified facts about the original hackathon code.

## Goals

1. Build a working full-stack productivity assistant in small, understandable increments.
2. Keep deterministic business operations in Python rather than relying on generated text for correctness.
3. Treat external actions (email/calendar changes) as explicit, validated tool operations.
4. Document the reasoning behind each architectural decision.
5. Add tests as each module is implemented.

## Intended technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Web client | ReactJS | Chat UI, user input, rendering responses and task views |
| HTTP API | Python + FastAPI | Request validation, application services, response contracts |
| Persistence | MongoDB | Users, conversations, messages, tasks and integration metadata |
| Language model | OpenAI API | Natural-language interpretation and response generation |
| External integrations | Google APIs | Authorized Gmail and Google Calendar operations |
| Testing | pytest; frontend test tooling to be selected | Verify units, API contracts and workflows |

These are the chosen technologies for this reconstruction. The exact framework versions, original libraries, model, OAuth flow, and feature inventory of the historical project have not yet been verified.

## High-level architecture

```text
                   Browser
               React application
                      |
                 HTTPS / JSON
                      |
                FastAPI backend
                      |
             Application / agent layer
                /      |       \
               /       |        \
          MongoDB   OpenAI API  Google APIs
          storage   language   Gmail / Calendar
                    reasoning   external actions
```

### Request lifecycle

1. The React client captures a user message and sends it to the backend over HTTP.
2. FastAPI validates the request and identifies the authenticated user.
3. The application layer loads the relevant conversation context.
4. The AI layer interprets the request and may propose a supported tool operation.
5. The backend validates tool arguments and applies authorization and confirmation rules.
6. A service performs the operation (for example, creating a task or calling a Google API).
7. The result and conversation state are persisted where appropriate.
8. The backend returns a structured response for the React client to render.

The model does not receive unrestricted database or Google API access. Tool execution stays in application code.

## Architecture decisions

### 1. Start with a modular monolith

The first implementation will be one deployable Python backend with clear modules for API routes, domain logic, persistence, AI orchestration, and integrations. Separate microservices would add deployment and networking complexity without a demonstrated scaling requirement.

### 2. Keep the LLM out of deterministic business logic

The model can interpret natural language and produce structured tool arguments. Python validates dates, permissions, required fields, and business rules before making changes. The application must not treat model-generated text as proof that an action succeeded.

### 3. Use MongoDB for application state

MongoDB documents are a natural fit for flexible conversation/message records and task metadata. We will still define document shapes, indexes, ownership fields, and validation rather than treating a schemaless database as structure-free.

### 4. Integrate Google through OAuth

Google user data must be accessed with explicit authorization and narrowly scoped OAuth permissions. Credentials and refresh tokens must not be committed to Git. The exact scopes will be selected when we implement each integration.

### 5. Make side effects observable and safe

External actions need input validation, error handling, clear success/failure responses, and tests. Where an action is consequential (especially sending email or creating an external event), the UX should make the action and its outcome clear; confirmation requirements will be enforced by the backend.

### 6. Keep secrets out of source control

API keys, OAuth client secrets, database credentials, and user tokens belong in environment configuration or a secrets manager. Only a sanitized `.env.example` will be committed.

## Planned feature areas

The resume description explicitly mentions task scheduling, email management, and calendar integration. The exact scope of the original “5+ features” is not fully known yet. This reconstruction will implement and document features individually rather than retroactively claiming that every planned capability existed in the original project.

## Repository roadmap

- [x] Phase 0 — Project brief and architecture baseline
- [ ] Phase 1 — Backend skeleton, configuration, health endpoint and tests
- [ ] Phase 2 — MongoDB connection, document design and repository layer
- [ ] Phase 3 — Conversation API and persistence
- [ ] Phase 4 — OpenAI client and safe tool-calling/orchestration
- [ ] Phase 5 — Task creation, listing, updating and scheduling
- [ ] Phase 6 — Google OAuth foundation
- [ ] Phase 7 — Calendar integration
- [ ] Phase 8 — Gmail integration
- [ ] Phase 9 — React chat interface and API client
- [ ] Phase 10 — End-to-end tests, security review and runbook

Each phase will have its own explanation and commit(s).

## Local development

Setup instructions will be added as the frontend and backend are implemented. Never paste secrets into issues, commits, screenshots, or chat messages.

## Learning and interview preparation

The accompanying documentation will explain the request path, modules, data models, API contracts, tool execution, failure modes, security boundaries, tests, and trade-offs. The goal is to understand the code rather than memorize a project pitch.

## Status

**Current status:** Architecture/documentation baseline only. No application functionality is implemented yet.
