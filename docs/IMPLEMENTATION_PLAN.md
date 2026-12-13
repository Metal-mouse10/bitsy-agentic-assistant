# Implementation plan

## Working agreement

Every implementation increment follows this sequence:

1. Explain the concepts and design.
2. Agree on the module boundary and API/data contract.
3. Implement a small vertical slice.
4. Add tests and run them where execution is available.
5. Document how to run and debug it.
6. Commit the change to GitHub.
7. Review the code and practice interview questions.

## Milestones

| Milestone | Deliverable | Exit criteria |
|---|---|---|
| 0 | Architecture baseline | Project purpose, assumptions and decisions documented |
| 1 | FastAPI skeleton | App starts; health endpoint responds; tests pass |
| 2 | Mongo persistence | Connection lifecycle, indexes and repository tests |
| 3 | Conversation API | Messages persisted and retrieved per user |
| 4 | OpenAI integration | Timeouts, error handling and safe configuration |
| 5 | Tool orchestration | Typed tool contracts; backend validates and executes |
| 6 | Task workflows | CRUD and scheduling semantics covered by tests |
| 7 | Google OAuth | State validation, least-privilege scopes, secure token handling |
| 8 | Calendar workflows | Read/create/update operations and error paths tested |
| 9 | Gmail workflows | Supported read/draft/send operations with clear authorization |
| 10 | React client | Chat UI, API client, loading/error states |
| 11 | End-to-end review | Local runbook, test suite and security checklist |

## Non-goals for the first version

- Microservices
- Redis or a message broker
- Vector database / retrieval-augmented generation
- Autonomous background actions without user-visible controls
- Claims of production readiness before deployment, security, and load testing

These can be considered later only when a concrete requirement justifies them.
