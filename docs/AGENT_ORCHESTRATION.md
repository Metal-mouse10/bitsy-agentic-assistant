# BITSY agent orchestration and request lifecycle

> This is the agreed clean-room reference design. It documents decisions made for this reconstruction; it does not claim these exact details were present in the lost hackathon implementation.

## 1. Product and architecture boundary

BITSY is a conversational productivity assistant. The known project description identifies a React frontend, Python backend, MongoDB, OpenAI APIs, Google APIs, and workflows including task scheduling, email management, and calendar integration.

For this reconstruction:
- Frontend: React application.
- Backend: Python + FastAPI modular monolith.
- Persistence: MongoDB.
- Model interface: OpenAI Responses API.
- External services: Google APIs, initially Gmail and Calendar.
- Orchestration: trusted Python application code controls every model/tool round trip.

The model interprets requests and proposes structured actions. It does not receive database credentials, Google OAuth tokens, or unrestricted network/database access.

## 2. Core components and responsibilities

| Component | Responsibility |
|---|---|
| React frontend | Displays conversations, gathers user input, renders status/results; never holds provider secrets |
| FastAPI routes | Authenticates request, validates input, invokes application service, returns response |
| Conversation service | Loads/saves conversations and messages; assembles model context |
| Memory service | Retrieves and updates durable user memories |
| Agent orchestrator | Builds model request, processes model output, validates tool calls, executes tools, manages loop and limits |
| Tool registry | Maps allowed tool names to schemas and trusted Python handlers |
| Integration service | Checks per-user provider connection and scopes; obtains authorized provider client |
| Google adapters | Encapsulate Gmail/Calendar API requests and provider-specific response handling |
| Repositories | Encapsulate MongoDB reads and writes |
| MongoDB | Stores application-owned records and workflow state |
| OpenAI API | Interprets natural language and returns text or structured tool-call requests |

## 3. Chat persistence is not a permanently open model connection

A conversation is a durable application record. An OpenAI API request is a bounded interaction. BITSY does not keep an OpenAI request or socket waiting while a user is away.

For each user message:
1. Authenticate the user and derive user_id on the server.
2. Verify that the conversation belongs to that user.
3. Persist the incoming user message.
4. Load recent messages and relevant long-term memories.
5. Load the user's enabled integrations and permitted tools.
6. Build the model request and call OpenAI.
7. Run any permitted tool-call loop.
8. Persist tool-call events/results and the final assistant message.
9. Return the response to React.

When the user returns later, the backend loads the needed context again. Tool definitions and system instructions are application configuration/code and can be reused; the backend does not need to rediscover or regenerate them from MongoDB on every turn.

### Context strategy

The database can retain a long-lived message history subject to retention, privacy, and deletion policies. The model context is deliberately smaller:
- current user message;
- a bounded window of recent messages;
- relevant durable memories;
- relevant application state, such as an active task;
- only the tool definitions allowed for this user/request.

Older messages are not automatically discarded just because they are outside the model context window. They can be retrieved when needed.

## 4. Proposed MongoDB collections

### users
Application identity and account metadata. Authentication implementation is a separate decision.

### conversations
One document per conversation, not one giant document containing every message.

Example:
```json
{
  "_id": "conversation_123",
  "user_id": "user_456",
  "title": "Jaipur trip planning",
  "created_at": "ISODate(...)",
  "updated_at": "ISODate(...)"
}
```

### messages
One document per message or conversation event. This avoids unbounded growth of a single conversation document.

Example:
```json
{
  "_id": "message_001",
  "user_id": "user_456",
  "conversation_id": "conversation_123",
  "role": "user",
  "content": "Find the hotel I considered for Jaipur.",
  "created_at": "ISODate(...)"
}
```

Assistant messages, tool-call requests, tool outputs, and execution status can be represented as typed events or related message records. The exact representation will be fixed during implementation.

### user_memories
Durable, selectively extracted facts or summaries useful across conversations. A first version may use one document per user with a bounded summary and structured memory entries. Do not treat this as the authoritative transcript.

Example:
```json
{
  "_id": "user_456",
  "user_id": "user_456",
  "summary": "The user planned a Jaipur trip and compared centrally located hotels.",
  "memories": [
    {
      "memory_id": "memory_001",
      "content": "Considered Hotel X for the Jaipur trip.",
      "source_conversation_id": "conversation_123",
      "source_message_ids": ["message_019"],
      "created_at": "ISODate(...)",
      "updated_at": "ISODate(...)"
    }
  ],
  "updated_at": "ISODate(...)"
}
```

Memory is a retrieval aid, not proof of what was said or whether an external action succeeded. For exact historical details, retrieve the original messages. Memories should be updated selectively, with a way to correct or remove stale facts.

### integrations
One record per user/provider connection (or per account connection if multiple accounts are supported).

Example:
```json
{
  "_id": "integration_001",
  "user_id": "user_456",
  "provider": "google",
  "status": "connected",
  "granted_scopes": ["gmail.readonly", "calendar.events"],
  "credential_reference": "vault-reference",
  "connected_at": "ISODate(...)",
  "updated_at": "ISODate(...)"
}
```

OAuth tokens are stored securely server-side (for example, encrypted at rest or in a secrets vault). The model and browser never receive them. The integration record stores connection metadata and a secure credential reference, not plaintext tokens.

### tasks
Application-owned tasks/reminders, separate from calendar events. A task may optionally link to a Google event, but the concepts are not identical.

## 5. Tool registry and per-user integrations are different

The tool registry is application configuration/code. It describes actions BITSY knows how to perform and maps names to trusted Python handlers.

Conceptual example:
```python
TOOL_REGISTRY = {
    "search_emails": search_emails,
    "get_email": get_email,
    "create_calendar_event": create_calendar_event,
    "create_task": create_task,
}
```

A tool definition sent to the model describes the function name, purpose, JSON argument schema, and constraints. It is an interface contract, not the implementation itself.

The integration record is user-specific database state:
- Is Google connected for this user?
- Which scopes were granted?
- Which Google account is connected?
- Is the connection revoked/expired/healthy?

The Google adapter is the actual implementation that uses an authorized credential to call the provider API.

A tool can exist globally but be unavailable to a user whose integration or granted scopes do not permit it. The orchestrator builds an allowed tool set for each request.

## 6. Agent orchestration: controlled tool-calling loop

The orchestrator is Python application code. It coordinates the model, tool registry, integration checks, provider adapters, repositories, and safety rules.

For a request such as "Find Rahul's email about tomorrow's meeting and add it to my calendar":

1. Orchestrator builds context and sends model instructions, the user message, and permitted tool definitions to OpenAI.
2. The model may return a function-call item such as `search_emails` with structured arguments.
3. Orchestrator parses the call and validates:
   - tool name is in the allowed registry;
   - arguments match the schema and application rules;
   - user is authenticated and authorized;
   - required provider integration is connected;
   - granted OAuth scopes permit the operation;
   - rate, result-count, time, and execution limits are respected.
4. The handler calls the integration service, which obtains the user's authorized Google client.
5. The Gmail adapter calls Gmail and returns a normalized, bounded result.
6. Orchestrator returns the tool result to OpenAI, associated with the original tool-call ID.
7. The model interprets the result and may request another tool, such as `create_calendar_event`.
8. Orchestrator repeats validation and execution. Consequential actions may require explicit user confirmation.
9. Backend reports success only after Google confirms the event was created. It persists the result and returns the final response.

The model proposes; the orchestrator authorizes and coordinates; adapters perform provider-specific I/O.

## 7. Email retrieval: do not send every email body to the model

The backend does not need to perfectly understand semantic relevance before the model is involved. Use staged retrieval:

1. Model proposes a bounded search query, for example sender Rahul plus terms/date range.
2. Backend validates the query and enforces a hard result limit and timeout.
3. Gmail returns candidate message identifiers and metadata.
4. Adapter normalizes results and initially returns only useful metadata/snippets (sender, subject, date, snippet, message ID), not every full body or attachment.
5. Model identifies promising candidates.
6. Backend fetches full content only for selected candidate IDs, after rechecking ownership and permissions.
7. Model extracts meeting details from the selected email.
8. Backend validates dates/time zones and required event fields before creating the calendar event.

This is a staged retrieval pattern: broad search, bounded candidates, model selection, selective detail fetch. For large result sets, pagination or another search round can be used. The model may request a preferred result count, but backend policy imposes the maximum.

Relevance can use several signals, not just recency:
- semantic match to the user's request;
- sender/recipient match;
- subject and snippet terms;
- date range and recency;
- conversation/thread relationship;
- user-provided constraints;
- source metadata and confidence.

The model can rank candidates, but deterministic filters and limits remain backend responsibilities. Do not send unnecessary sensitive email content to the model.

## 8. Integration layer responsibilities

Keep provider-specific details out of route handlers and the orchestrator.

Suggested structure:
```text
backend/
  app/
    api/
      routes/
    core/
    domain/
    repositories/
    services/
      conversation_service.py
      memory_service.py
      integration_service.py
    agent/
      orchestrator.py
      context_builder.py
      tool_registry.py
      tool_schemas.py
    integrations/
      openai/
        client.py
      google/
        oauth.py
        token_store.py
        gmail/
          client.py
          adapter.py
        calendar/
          client.py
          adapter.py
```

Responsibilities:
- `oauth.py`: authorization URL, callback handling, state validation and token exchange.
- `token_store.py`: securely persist, retrieve, refresh and revoke tokens.
- `integration_service.py`: verify that the current user has the provider and required scopes.
- `gmail/adapter.py`: translate BITSY search/get-email operations into Gmail API calls and normalize results.
- `calendar/adapter.py`: validate and translate BITSY event data into Calendar API calls and normalize provider responses.
- `orchestrator.py`: coordinate tool selection, validation, execution, results, retries and turn limits.

The orchestrator should not contain raw Gmail/Calendar HTTP request logic. The adapter should not decide whether the model is allowed to perform an action. Each layer has one responsibility.

## 9. Reliability and security invariants

- Derive user_id from authenticated server-side identity; never trust a client-supplied owner ID.
- Scope every conversation, message, task, memory, and integration query to the authenticated user.
- Never expose OpenAI keys, Google client secrets, access tokens, or refresh tokens to React or the model.
- Treat model-generated tool arguments as untrusted input.
- Allowlist tool names; validate argument schemas and domain rules.
- Enforce maximum tool rounds, calls, result counts, timeouts, and request sizes.
- Use explicit confirmation for consequential actions where appropriate.
- Use idempotency keys or operation records for retried writes, to reduce duplicate events/emails/tasks.
- Distinguish requested, in-progress, succeeded, and failed operations. A timeout does not prove that a provider-side write failed.
- Log structured operation IDs and safe metadata; avoid logging full email bodies or credentials.
- Persist original messages and execution outcomes separately from generated summaries.
- Handle revoked OAuth access, expired tokens, provider rate limits, network failures, and partial failures.

## 10. Frontend's role

React is a presentation and interaction layer, not the agent orchestrator.

It:
- displays conversation history;
- sends a message and conversation ID to FastAPI;
- displays assistant responses and operation status;
- collects confirmation for actions when requested;
- displays integration connection state and launches the OAuth flow.

It does not call Google APIs using stored provider tokens, decide authorization, execute model tool calls, or connect directly to MongoDB.

## 11. Decisions still to make during implementation

- Authentication provider and user identity model.
- Whether to use MongoDB-only conversation storage or also OpenAI-managed Conversations. The reference implementation initially treats MongoDB as the application source of truth.
- Exact message/event schema and indexes.
- Memory extraction cadence, retrieval strategy, and user controls.
- Exact Google OAuth scopes and supported Gmail/Calendar operations.
- Confirmation policy for event creation, email sending, edits and deletion.
- Streaming UX vs ordinary request/response.
- Retention, export, and deletion policy.

## 12. Important distinction from the historical project

The resume confirms the broad stack and feature categories only. FastAPI, the collection design, the orchestration loop, the staged email retrieval design, and the module structure are reconstruction decisions made to create a coherent, interview-defensible implementation.
