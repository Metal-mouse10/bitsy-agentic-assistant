# Architecture decisions

This document records decisions for the BITSY clean-room reconstruction. It is not evidence of the original hackathon implementation.

## Context and constraints

- The historical source repository is unavailable.
- The project description names ReactJS, Python, MongoDB, OpenAI APIs, and Google APIs.
- The described workflows include task scheduling, email management, and calendar integration.
- The implementation must be teachable and defensible, not over-engineered.

## Decisions

### ADR-001: Modular monolith for the backend

**Decision:** Start with one FastAPI application organized into routes, services, domain logic, persistence, AI orchestration, and integrations.

**Reasoning:** A single deployment is easier to run and debug. Module boundaries provide separation of concerns without adding service discovery, distributed transactions, or network failure modes.

**Revisit when:** Independent scaling, separate ownership, or operational isolation becomes necessary and measurable.

### ADR-002: LLM proposes; application code disposes

**Decision:** Use the model for language interpretation and structured tool proposals. Validate and execute all operations in trusted Python code.

**Reasoning:** Generated output is probabilistic. Permissions, date validation, ownership checks, database writes, and external API calls must be deterministic and testable.

**Invariant:** A natural-language statement such as “I created the event” is not a success signal. The backend reports success only after the external API confirms it.

### ADR-003: MongoDB stores application state

**Decision:** Use MongoDB for user-owned conversations, messages, tasks, and integration metadata.

**Reasoning:** Conversation and task records can evolve as the application develops. We will still define validation rules and indexes explicitly.

**Initial data ownership rule:** Every user-owned record must be scoped by a stable user identifier. No query may rely on a client-supplied owner ID without server-side authentication/authorization.

### ADR-004: Google integrations use OAuth 2.0

**Decision:** Use the Google authorization flow with least-privilege scopes and server-side token handling.

**Reasoning:** Gmail and Calendar data are user data. API keys alone are not a substitute for user authorization.

**Security rule:** Client secrets, access tokens, refresh tokens, and session secrets are never committed. The exact token-storage design will be documented before implementation.

### ADR-005: Explicit boundaries for side effects

**Decision:** Separate read operations from write operations and make consequential writes clear to the user. Add backend validation, structured errors, and tests.

**Reasoning:** Sending an email or creating/modifying a calendar event has effects outside the application. The assistant must not silently claim actions it did not complete.

### ADR-006: Incremental implementation with tests

**Decision:** Add one vertical slice at a time and include tests and documentation for each.

**Reasoning:** A working, explainable increment is easier to review than a large untested code dump.

## Proposed backend boundaries

- `api/`: HTTP endpoints and request/response schemas.
- `core/`: configuration, logging, shared exceptions and security primitives.
- `domain/`: core entities and business rules.
- `repositories/`: persistence operations.
- `services/`: application use cases.
- `agent/`: prompt construction, tool schemas, orchestration and result handling.
- `integrations/`: OpenAI and Google API adapters.

## Open questions to resolve during implementation

- Which exact five-plus features were present in the original project?
- Was the original Python framework Flask, FastAPI, or something else?
- Which OpenAI model/API style and tool-calling mechanism were used?
- Did task scheduling mean internal reminders, calendar events, or both?
- What exact Gmail operations were supported (read, search, draft, send, label)?
- What authentication/user identity model did the original project use?
- Was nutrition tracking part of the same BITSY project or a separate feature?

These remain open until supported by reliable project artifacts or confirmed details.
