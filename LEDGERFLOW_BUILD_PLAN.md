# LedgerFlow — Strict Phase-Wise Build Plan

> **Project:** LedgerFlow  
> **Product:** Mobile-first payroll and advance-intelligence SaaS for micro-businesses with approximately 2–10 workers  
> **Primary implementation tool:** OpenAI Codex  
> **Development environment:** Windows, VS Code, PowerShell, Git, Docker Desktop  
> **Build approach:** One verified phase at a time. Do not skip phases or implement future features early.

---

## 0. How Codex Must Use This File

This document is the project's source of truth for scope, architecture, coding standards, implementation order, and acceptance criteria.

1. Read this entire file before changing or creating project files.
2. Work only on the phase explicitly requested by the user. Do not continue to the next phase automatically.
3. Do not implement features from later phases “for completeness”. Create only the interfaces or folders that are genuinely necessary for the current phase.
4. Before editing, inspect the existing repository and identify files that already exist. Preserve valid work. Never delete, overwrite, rename, or regenerate an existing file without first explaining why it is necessary and getting the user's approval.
5. If an existing implementation conflicts with this plan, explain the conflict and propose the smallest safe correction. Do not silently rewrite large parts of the project.
6. Follow the existing naming, formatting, component, API, and architectural patterns in the codebase. When a similar feature already exists, extend or reuse it instead of creating a second pattern.
7. Keep the implementation as simple as possible while satisfying the requirements. Prefer the smallest maintainable solution over abstractions, frameworks, services, or dependencies that are not currently needed.
8. Do not claim a phase is complete unless its acceptance criteria have been checked and the relevant tests or verification commands have actually been run. Clearly identify anything that could not be verified.
9. After each task, report: files created/changed, what was implemented, commands run, test results, any manual steps the user must perform, and the exact next phase. Do not begin that next phase until asked.
10. Give Windows PowerShell commands when explaining setup or verification. Do not assume the user is working in a Linux terminal.

## 1. Product Definition

LedgerFlow helps a small business owner keep reliable records of worker pay, advances, leave, overtime, and bonuses. It turns messages and bank-statement rows into reviewable suggestions, calculates payroll transparently, and gives each worker a simple paycheck summary.

### Primary users

- **Owner:** manages the organization, workers, payroll events, transaction review, payroll runs, and exports.
- **Worker:** views a time-limited paycheck summary and can raise a dispute about a line item.

### Core product principles

- Financial correctness is more important than automation or visual polish.
- The owner remains responsible for confirming financial facts before they enter payroll.
- The worker must be able to understand how their net pay was calculated.
- The application must work well on a 375px-wide mobile screen before desktop layouts are optimized.
- The first release is a payroll-intelligence and record-keeping tool. Do not claim that it is a legally certified payroll processor or that it satisfies every statutory payroll obligation.
- Do not initiate real bank transfers or payments. Initial payout support is limited to clearly labelled exports and reports.

## 2. Non-Negotiable Engineering Rules

### 2.1 Simplicity and code quality

- Keep code straightforward, readable, and easy for an intermediate Python developer to understand.
- Prefer explicit functions and clear names over clever abstractions, metaprogramming, or deeply nested logic.
- Do not add a generic framework, plugin system, event bus, repository layer, dependency-injection framework, microservice, or design pattern unless a current requirement clearly needs it.
- Do not duplicate business logic between the frontend and backend. The backend is the source of truth for payroll and financial calculations.
- Reuse existing utilities, UI components, API clients, schemas, and patterns wherever appropriate.
- Do not add dependencies for functionality that can be implemented cleanly with the current stack.
- Avoid speculative features and “future-proofing”. Implement only current-phase requirements and necessary foundations.
- Keep functions and modules focused. Split a file when doing so improves clarity, not merely to create more files.
- Remove unused imports, dead code, unused variables, abandoned scaffolding, and unused dependencies before marking a phase complete.

### 2.2 No code comments

- **Do not add comments to source code.**
- Do not add inline comments, block comments, commented-out code, TODO comments, or explanatory comments in Python, TypeScript, TSX, CSS, SQL, JSON, YAML, or shell scripts.
- Avoid docstrings as well. Use clear function, variable, class, and file names instead.
- Do not remove legally required license headers or tool-required generated headers without checking first. If a tool generates comments automatically, explain why they exist and keep them only when required.
- Documentation belongs in Markdown files, not in source-code comments.

### 2.3 Contextual consistency

- Before creating a component, model, endpoint, helper, or utility, search the codebase for an existing equivalent or a similar pattern.
- Extend existing code when that is the clearest solution. Do not create a duplicate component or a second way to perform the same task.
- Match established naming conventions, folder placement, styling, error handling, validation, and response formats.
- Keep API names and field names consistent from database models through Pydantic schemas, API responses, and frontend types.
- If a required pattern does not yet exist, create one simple pattern and use it consistently. Do not introduce multiple alternatives.

### 2.4 Financial data integrity

- Use PostgreSQL `NUMERIC`/Python `Decimal` for money. Never use floating-point values for financial calculations or stored monetary values.
- Store currency explicitly. The default organization currency is INR, but do not hard-code INR into calculation logic.
- Use explicit dates and documented timezone behavior. Do not silently convert a business date into a different date through timezone handling.
- Never directly edit or delete a posted financial ledger entry or its amount, quantity, worker, event type, or effective date.
- Correct a posted entry with a new reversal/voiding entry linked to the original, or with a clearly identified adjustment entry. Preserve the original record permanently.
- Pending/unconfirmed submissions are not posted ledger entries. Their review status may change because they are workflow records, not immutable financial facts.
- Never post low-confidence AI/ML output to the ledger without explicit owner confirmation. For the MVP, require owner confirmation even for high-confidence predictions.
- Payroll calculations must be deterministic, traceable, and covered by tests.
- Store enough information with a payroll run to reproduce and explain the calculation later. A later ledger entry must not silently change a previously finalized payroll run.
- Never silently round intermediate financial values. Define and test the final rounding policy.
- Use database transactions for operations that must succeed or fail together.

### 2.5 Security and privacy

- Never hard-code API keys, passwords, JWT secrets, database credentials, WhatsApp tokens, or provider secrets.
- Read secrets from environment variables. Keep real `.env` files out of Git. Maintain a safe `.env.example` containing variable names and non-secret examples only.
- Never print secrets, access tokens, full bank details, or sensitive personal data in logs or error messages.
- Scope every organization-owned database read and write by the authenticated user's `org_id`.
- Add database Row-Level Security as defence in depth once tenant authentication and database access patterns are established. Do not rely on frontend filtering for tenant isolation.
- Hash passwords using a suitable password-hashing algorithm. Store only hashed magic-link tokens, not raw tokens.
- Magic links must be unguessable, scoped to one worker/paycheck, expire, and provide only the minimum required access. The target review window is 48 hours unless the owner configures otherwise.
- Validate input on the backend. Apply file-size/type limits to uploads and rate limits to public token routes and webhooks.
- Use synthetic or anonymized information during development. Do not commit real worker, salary, phone, bank, or UPI data.
- Do not expose internal stack traces or database errors to users.

### 2.6 Testing and verification

- Add tests with the feature; do not postpone all testing until the end.
- Every financial calculation, permission check, ledger correction, confidence gate, and payroll state transition needs tests.
- Use small deterministic fixtures. Do not make tests depend on real external services, real WhatsApp accounts, or live LLM calls.
- Mock external providers in automated tests and provide a local/manual verification path for integrations.
- Run relevant tests, formatters, linters, and type checks after each meaningful change.
- Do not disable, weaken, skip, or delete a failing test merely to get a green test run. Fix the underlying issue or explain the blocker.

## 3. Architecture and Technology Choices

Use a simple monorepo with a Next.js frontend and a FastAPI backend.

### Frontend

- Next.js App Router with TypeScript.
- Tailwind CSS, shadcn/ui, and Lucide icons.
- Mobile-first responsive layouts, starting at 375px width.
- PWA manifest and installable app shell. Add service-worker/offline behavior only when needed and cache static assets only initially.
- Keep the frontend focused on presentation, input validation for usability, and API calls. The backend owns financial rules.

### Backend

- Python 3.11 or newer, FastAPI, Pydantic v2, SQLAlchemy 2.0, and Alembic.
- Prefer synchronous SQLAlchemy sessions for the initial application unless a measured requirement justifies async database access. Do not mix sync and async database patterns.
- Keep business rules in small service modules called by API routers.
- Use `Decimal` for monetary calculations.
- Use pytest for backend tests and Ruff for Python linting/formatting.

### Data and task processing

- PostgreSQL 16 or a compatible currently supported version.
- Redis 7 or a compatible currently supported version, introduced when background processing is required.
- Use Docker Compose for local infrastructure so the user does not need to install PostgreSQL and Redis directly on Windows.
- Run the frontend and backend locally during early development for easier debugging. Add API/web containers after the application has a stable local development flow.
- Add Celery only when asynchronous work is introduced, such as audio transcription or large bank CSV processing. Do not add it as unused infrastructure in the first scaffold.

### Data science and AI

- Pandas, NumPy, scikit-learn, LightGBM, SciPy, and RapidFuzz only where the relevant phase requires them.
- Use synthetic data to test ingestion, feature engineering, and model pipelines. Do not use synthetic-only evaluation metrics as evidence of real-world model performance.
- ML/LLM outputs are suggestions with confidence and traceable inputs, not authoritative financial records.
- Keep provider-specific AI code isolated behind a small service interface only when more than one provider is actually required. Do not build an elaborate provider framework prematurely.

### External integrations

- WhatsApp Business Cloud API is a later phase. Do not require Meta credentials to run or test the core application.
- Speech-to-text and LLM extraction must be replaceable or mockable in tests.
- Bank ingestion begins with CSV files. Do not add direct bank-account connectivity or payment execution in the initial release.

### Version policy

Use current stable releases that are mutually compatible at implementation time. Check official documentation before selecting versions. Pin dependencies after the initial environment is verified, and commit lockfiles. Do not upgrade the entire stack during an unrelated feature phase.

## 4. Target Repository Structure

Create this structure gradually, when each folder is needed. Do not fill it with empty files or placeholder modules just to match the tree.

```text
ledgerflow/
├── LEDGERFLOW_BUILD_PLAN.md
├── README.md
├── .gitignore
├── .env.example
├── docker-compose.yml
├── apps/
│   ├── api/
│   │   ├── pyproject.toml
│   │   ├── alembic.ini
│   │   ├── alembic/
│   │   │   └── versions/
│   │   ├── app/
│   │   │   ├── main.py
│   │   │   ├── core/
│   │   │   ├── models/
│   │   │   ├── schemas/
│   │   │   ├── routers/
│   │   │   ├── services/
│   │   │   ├── ml/
│   │   │   └── integrations/
│   │   └── tests/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── lib/
│       ├── public/
│       ├── types/
│       └── tests/
├── data/
│   ├── sample/
│   └── generated/
├── docs/
│   └── decisions/
└── scripts/
```

### Folder responsibilities

- `apps/api/app/core/`: configuration, database session, security, and shared application setup.
- `apps/api/app/models/`: SQLAlchemy database models only.
- `apps/api/app/schemas/`: Pydantic request and response schemas.
- `apps/api/app/routers/`: HTTP endpoints and request/response handling.
- `apps/api/app/services/`: business logic, ledger operations, payroll calculations, exports, and other application services.
- `apps/api/app/ml/`: feature engineering, model training, inference, evaluation, and synthetic data generation.
- `apps/api/app/integrations/`: external provider clients such as WhatsApp and speech-to-text.
- `apps/api/tests/`: backend unit and integration tests.
- `apps/web/app/`: Next.js routes and layouts.
- `apps/web/components/`: reusable UI components. Follow existing component patterns before adding new ones.
- `apps/web/lib/`: API client and shared frontend utilities.
- `apps/web/types/`: shared frontend TypeScript types when they are not naturally colocated.
- `data/sample/`: small, non-sensitive sample files committed to Git.
- `data/generated/`: generated local data; exclude generated/private data from Git unless a specific fixture is intentionally committed.
- `docs/decisions/`: short architecture decision notes only when a meaningful decision needs to be recorded.

## 5. Phased Implementation Plan

Each phase has a scope boundary and an acceptance gate. Codex must stop at the end of the requested phase.

---

## Phase 0 — Repository Scaffold and Local Development Foundation

### Goal
Create the project from scratch, establish the folder structure, and prove that the frontend, backend, and local database infrastructure can run.

### Implement

1. Inspect the workspace and confirm whether it is empty or already contains project files.
2. Create the target monorepo structure described in Section 4 without nesting a second `ledgerflow/` folder inside an existing project root.
3. Add root `.gitignore`, `.env.example`, `README.md`, and a minimal Docker Compose file for PostgreSQL. Add Redis only if it is actually required by the initial setup.
4. Scaffold a minimal Next.js TypeScript application in `apps/web/`.
5. Scaffold a minimal FastAPI application in `apps/api/` with a health endpoint.
6. Add backend dependency configuration and a frontend lockfile.
7. Add environment-based configuration with safe local defaults where appropriate. Never create a real secret.
8. Document exact Windows PowerShell setup, start, stop, and verification commands in the README.
9. Configure basic formatters/linters and a minimal test command for each application.

### Do not implement yet

- Authentication, organization/worker management, payroll, ledger functionality, ML, LLMs, WhatsApp, Celery, or production deployment.
- Empty modules for every future feature.

### Acceptance gate

- The repository follows the target top-level structure.
- The frontend starts and displays a basic LedgerFlow page.
- The FastAPI server starts and its health endpoint responds successfully.
- PostgreSQL starts through Docker Compose and the API can verify database connectivity when configured.
- `.env` is ignored by Git and `.env.example` contains no real secrets.
- Frontend and backend basic checks pass.
- README setup commands work on Windows PowerShell.

---

## Phase 1 — Application Shell and Mobile-First Design System

### Goal
Build the basic owner-facing application shell before connecting real business functionality.

### Implement

1. Create a clean LedgerFlow visual identity using a restrained, professional financial-product style.
2. Build the owner layout with a mobile bottom navigation: Home, Reconcile, Run Pay, and Team.
3. Build responsive desktop navigation without compromising the mobile layout.
4. Establish reusable buttons, form fields, cards, dialogs, status labels, loading states, empty states, and error states only where they are needed.
5. Create placeholder route pages for the main owner sections, with clearly labelled empty states rather than fake operational data.
6. Add the PWA manifest, app icons, theme color, and correct viewport configuration.
7. Keep interactive controls accessible and provide at least 44px touch targets.

### Do not implement yet

- Fake payroll calculations, fake bank predictions, fake AI chat, or non-functional buttons that imply an action occurred.
- Complex animation or offline financial write support.

### Acceptance gate

- All main routes render without errors.
- Layout is usable at 375px width and at desktop widths.
- Bottom navigation works and highlights the current section.
- Keyboard focus and labels are usable.
- PWA manifest is valid and the app can be installed in a supported browser.
- No dead buttons or misleading fake functionality remain.

---

## Phase 2 — Database Foundation, Authentication, Organizations, and Workers

### Goal
Establish secure organization-scoped access and basic team management.

### Implement

1. Configure SQLAlchemy, database sessions, Alembic, and the initial migration workflow.
2. Add the minimum required models:
   - `organizations`
   - `users` or `organization_users` for owner authentication and organization membership
   - `workers`
3. Add owner registration/login and authenticated session handling using a secure password hash and signed tokens/cookies appropriate to the web application.
4. Add organization scoping to all authenticated queries and mutations.
5. Add owner screens and API endpoints to create, view, update, deactivate, and list workers.
6. Validate worker type (`salaried`, `hourly`, `hybrid`), salary, phone, and optional payment details.
7. Add database constraints and indexes for ownership and common lookups.
8. Add tenant-isolation tests. Add PostgreSQL Row-Level Security as defence in depth once the application connection strategy supports it correctly.

### Data rules

- Use UUID identifiers.
- Store salary values as `NUMERIC` and map them to Python `Decimal`.
- Do not require bank or UPI details to create a worker.
- Deactivating a worker must not delete historical financial data.

### Acceptance gate

- A user can register/login and access only their organization.
- An owner can create, view, edit, and deactivate workers.
- A user from Organization A cannot read or modify Organization B data, including through a guessed UUID.
- Migrations can be applied to a clean database and upgraded from the previous migration.
- Validation, authentication, and tenant-isolation tests pass.

---

## Phase 3 — Event Intake and Immutable Financial Ledger

### Goal
Build the trustworthy financial record system before introducing AI or bank predictions.

### Implement

1. Separate unconfirmed submissions from confirmed financial facts.
2. Add an `event_submissions` or equivalent review/inbox model for pending manual, message, or voice-derived submissions. This model may have a review status such as `pending`, `confirmed`, `rejected`, or `needs_clarification`.
3. Add an immutable `payroll_events`/ledger model for posted financial facts. Include organization, worker, source, event type, amount or quantity, effective date, creation time, and source/reference metadata.
4. Support the core event types:
   - paid leave
   - unpaid leave
   - overtime hours
   - advance given
   - bonus
   - adjustment
   - reversal/voiding entry
5. Create manual event submission and owner-review screens.
6. When the owner confirms a submission, validate it and append a ledger entry within a database transaction.
7. Implement corrections by appending reversal/voiding or adjustment entries linked to the original. Never update or delete the original ledger entry.
8. Record who confirmed, reversed, or adjusted an event and when.
9. Add duplicate detection for repeated submissions where practical, but do not silently discard a legitimate transaction.

### Data model guidance

- A pending submission is a workflow record and is distinct from a posted ledger event.
- A posted ledger event is immutable. Do not store a mutable `pending_confirm` state on the immutable ledger row.
- Use clear signs and event semantics. Do not allow negative amounts to have ambiguous meaning; document whether reversals use signed amounts or a distinct reversal type and enforce one consistent convention.
- Use database permissions or application-level safeguards and tests to prevent ledger updates/deletes.

### Acceptance gate

- An owner can submit a manual event and see it in the review queue.
- Confirming a valid event appends one ledger entry.
- Rejecting a submission does not create a financial ledger entry.
- Correcting a posted event preserves the original and appends a linked reversal/adjustment.
- Unauthorized users cannot access another organization's submissions or ledger.
- Tests prove that posted ledger entries cannot be updated or deleted through application services.

---

## Phase 4 — Payroll Calculation Engine and Payroll Run Snapshots

### Goal
Calculate worker pay from confirmed ledger events in a deterministic and explainable way.

### Implement

1. Define a small, explicit payroll policy configuration for each organization.
2. Support monthly salaried, hourly, and hybrid workers with clearly documented calculation rules.
3. Calculate base pay, paid/unpaid leave effects, overtime, bonuses, and advance deductions.
4. Make pay-period dates and effective-date inclusion rules explicit.
5. Add payroll run states with controlled transitions, initially:
   - `draft`
   - `worker_review`
   - `approved`
   - `paid` (recording that the owner reports payment; no transfer is executed)
6. Add `payroll_runs`, `payroll_run_items`, and `payroll_run_event_links` or an equivalently traceable structure.
7. Store a calculation snapshot for every worker and payroll run, including the policy inputs and ledger events used.
8. Prevent the same ledger event from being deducted or included twice in the same applicable period unless explicitly allowed by policy.
9. Add a payroll preview UI showing itemized earnings and deductions before approval.
10. Require explicit owner approval before a run can become approved.

### Important policy requirement

Do not invent statutory or universal leave/overtime formulas. Make the organization's calculation policy explicit and configurable. For the first implementation, document the chosen default calculation method and allow it to be changed through validated settings. The owner must be able to understand the divisor, eligible days/hours, overtime multiplier, and rounding policy.

### Acceptance gate

- Payroll calculation functions are independently unit-tested with known input/output examples.
- Salaried, hourly, and hybrid examples calculate as documented.
- Paid leave, unpaid leave, overtime, bonuses, advances, reversals, and adjustments are handled correctly.
- A payroll run stores a reproducible snapshot of the calculation and linked ledger entries.
- A later ledger event does not silently mutate a previously generated snapshot.
- Payroll status transitions and approval permissions are tested.

---

## Phase 5 — Bank CSV Import and Human Reconciliation

### Goal
Allow owners to upload bank statement CSVs and classify transactions with a review-first workflow.

### Implement

1. Add a bank transaction model containing organization, date, amount, raw narration, import batch, classification suggestion, confidence, matched worker, and owner decision.
2. Build a CSV upload flow with file-size limits, required-column mapping, date/amount validation, duplicate-import detection, and clear row-level errors.
3. Start with deterministic rules and RapidFuzz-based worker/nickname matching.
4. Create a transaction reconciliation queue with the actions:
   - Salary advance
   - Reimbursement
   - Ignore
   - Needs review
5. Allow the owner to select or correct the matched worker.
6. Only after explicit owner confirmation, append the corresponding ledger event and link it to the source bank transaction.
7. Preserve the original narration and imported values for auditability.
8. Add CSV fixtures for common Indian bank narration patterns, but use fictitious names and values.

### Do not implement yet

- Direct bank integrations, screen scraping, automatic payments, or automatic posting from model predictions.

### Acceptance gate

- Valid CSV files import and show their transactions.
- Invalid rows are reported without corrupting valid rows.
- Re-importing the same file does not create duplicate financial events.
- Owner classifications are saved and auditable.
- A confirmed advance creates exactly one linked ledger entry.
- Ignore/reimbursement decisions do not create an advance ledger event.

---

## Phase 6 — ML Advance Classifier and Anomaly Detection

### Goal
Add measurable, explainable ML suggestions without allowing the model to control financial records.

### Implement

1. Build a synthetic transaction generator for development and repeatable tests.
2. Create a transparent baseline classifier using rules or a simple scikit-learn model before adding LightGBM.
3. Engineer features such as round-amount indicators, day of month, worker-name similarity, amount-to-salary ratio, and narration keyword features.
4. Add a LightGBM classifier only if it improves measured performance over the baseline on a valid evaluation split.
5. Use time-aware or otherwise leakage-safe train/validation/test splitting. Keep test data separate from model selection.
6. Report precision, recall, F1, confusion matrix, and false-positive rate. Do not report synthetic-only results as real-world accuracy.
7. Persist model version, feature version, prediction, confidence, and prediction timestamp.
8. Route uncertain predictions to the review queue. For the MVP, require human confirmation for every prediction before posting a financial event.
9. Add anomaly checks for duplicate advances, unusually large advances, unusual overtime, and inconsistent values.
10. Treat Isolation Forest and other anomaly models as advisory. Keep deterministic high-risk checks even if an ML model exists.
11. Save owner corrections as labelled feedback with provenance. Do not automatically retrain or alter production models after every few swipes.

### Acceptance gate

- The inference pipeline is reproducible and has tests.
- Training and evaluation are separate from API request handling.
- Model and feature versions are recorded.
- An ML suggestion cannot directly create a ledger entry.
- Low-confidence and borderline cases remain in the review workflow.
- Anomaly warnings explain which rule or signal triggered them.
- Model metrics are presented with the dataset limitations clearly stated.

---

## Phase 7 — Text/Voice Capture and Structured AI Extraction

### Goal
Allow an owner or worker to submit plain-language payroll information and turn it into a reviewable structured submission.

### Implement

1. Start with text input and structured extraction for messages such as leave, overtime, advance, and bonus.
2. Define a strict Pydantic output schema for worker, event type, value, effective date, and confidence.
3. Match worker names and nicknames using RapidFuzz, with clear ambiguity handling.
4. Add voice-note upload and transcription after text extraction is tested.
5. Use Whisper API or a local transcription option through a small integration module selected by configuration.
6. Add extraction and transcription timeouts, file validation, and failure handling.
7. Save raw input and extracted fields in a pending submission, not in the immutable ledger.
8. Require owner confirmation before creating a ledger entry. Low confidence or ambiguous worker matches must require clarification.
9. Mock AI and transcription providers in tests. Do not require API keys for the test suite.

### Acceptance gate

- Clear text examples produce the expected structured submission.
- Ambiguous names, dates, amounts, and event types are flagged for clarification.
- Hinglish/English examples are included as test fixtures where practical.
- Provider failures do not create ledger entries.
- No AI/voice output bypasses owner review.

---

## Phase 8 — Bonus Simulator and Cash-Flow Risk Analysis

### Goal
Help the owner explore bonus budgets without compromising payroll obligations.

### Implement

1. Define the cash-flow inputs required: historical inflows, current balance, known fixed bills, upcoming payroll, and proposed bonus budget.
2. Validate that there is sufficient historical data before claiming a meaningful forecast.
3. Implement a straightforward baseline cash-flow calculation first.
4. Add Monte Carlo simulation only after input assumptions and distributions are documented.
5. Use a fixed random seed in tests and allow configurable simulation count.
6. Add constrained bonus allocation using SciPy optimization only when the constraints can be expressed and tested clearly.
7. Show the assumptions, estimated shortfall risk, safe bonus ceiling, and suggested allocation.
8. Clearly label outputs as estimates, not guarantees. The owner makes the final decision.

### Acceptance gate

- Simulations are reproducible in tests.
- Inputs are validated and missing history is handled honestly.
- Bonus allocations satisfy all configured constraints.
- The UI shows assumptions and does not imply certainty.
- The simulator does not modify payroll or ledger data by itself.

---

## Phase 9 — Worker Paycheck Story, Disputes, and Exports

### Goal
Give workers a secure, understandable way to review their payroll and give owners reliable exports.

### Implement

1. Build `/paycheck/[token]` as a mobile-first, read-only worker view.
2. Generate cryptographically secure, time-limited magic-link tokens and store only token hashes.
3. Scope each token to one worker and one payroll run. Enforce expiry and the configured review window.
4. Show net pay and an itemized breakdown of base salary, overtime, bonus, leave, advances, and adjustments.
5. Add a dispute submission route with message validation, rate limiting, and owner notification inside the application.
6. Add PDF payslip generation using one selected library.
7. Add clearly formatted bank/NEFT/UPI CSV export. Do not send money or claim that an export is a completed payment.
8. Keep historical paycheck snapshots consistent with the payroll run that produced them.

### Acceptance gate

- A valid token can access only its corresponding paycheck.
- Expired, revoked, altered, or unrelated tokens are rejected.
- Sensitive worker data is not exposed through URL parameters or logs.
- A worker can submit a dispute only for the permitted paycheck/review window.
- PDF and CSV exports match the stored payroll snapshot.

---

## Phase 10 — WhatsApp Business Integration

### Goal
Connect the working capture/review workflow to WhatsApp after the core application is stable.

### Implement

1. Configure WhatsApp Business Cloud API credentials through environment variables.
2. Verify webhook authenticity and handle provider verification challenges.
3. Ingest supported text messages and voice-note metadata/media safely.
4. Pass messages through the same submission and review services used by the web application.
5. Send owner review messages with supported interactive reply options where available.
6. Handle retries, duplicate webhook deliveries, provider errors, and idempotency.
7. Store provider message IDs for traceability without logging secrets or unnecessary personal data.
8. Provide a local mock integration so development and tests do not require a live WhatsApp account.

### Acceptance gate

- Webhook signatures and verification are tested.
- Duplicate webhook deliveries do not create duplicate submissions or ledger events.
- Unsupported message types fail safely.
- WhatsApp-derived events follow the same owner-confirmation gate as all other inputs.
- The rest of the application works when WhatsApp credentials are absent.

---

## Phase 11 — Hardening, End-to-End Testing, and Deployment Preparation

### Goal
Prepare a stable pilot release and verify the entire flow from intake through payroll review and export.

### Implement

1. Add end-to-end tests for the main owner workflow and worker paycheck workflow.
2. Test at 375px mobile width and representative desktop sizes.
3. Test keyboard navigation, labels, focus states, loading, errors, and empty states.
4. Verify organization isolation across all API routes and background tasks.
5. Verify immutable ledger behavior and payroll snapshot reproducibility.
6. Add structured, privacy-safe logging and basic health checks.
7. Add production environment configuration, secure cookie settings, CORS restrictions, HTTPS assumptions, backup guidance, and migration instructions.
8. Containerize API and web only after local development is stable and document a repeatable deployment process.
9. Run dependency and secret checks; ensure no `.env`, private data, or generated model artifacts are accidentally committed.
10. Prepare synthetic demo data and a concise pilot checklist.

### Acceptance gate

- Main flows pass end-to-end tests.
- No critical tenant-isolation, ledger-integrity, or token-access failures remain.
- All documented setup and migration commands work from a clean checkout.
- PWA usability is verified on a real phone where available.
- Logs do not reveal secrets or unnecessary sensitive data.
- Deployment and recovery steps are documented.

---

## 6. Initial Database Concepts

Implement these gradually in the phases above. Do not create every table in Phase 0.

| Concept | Purpose |
|---|---|
| `organizations` | Business settings, currency, payroll cycle, overtime and leave policy |
| `users` / `organization_users` | Owner identity, authentication, and organization membership |
| `workers` | Worker profile, worker type, salary basis, and optional payout reference |
| `event_submissions` | Pending manual, text, voice, or integration-derived information awaiting review |
| `payroll_events` | Immutable confirmed financial ledger entries |
| `bank_import_batches` | Source file and import-level metadata for deduplication and audit |
| `bank_transactions` | Imported bank rows, predictions, worker matches, and owner decisions |
| `payroll_runs` | Payroll period, organization, state, totals, and calculation policy snapshot |
| `payroll_run_items` | Per-worker earnings, deductions, and net-pay snapshot |
| `payroll_run_event_links` | Traceability from payroll calculations to ledger events |
| `paycheck_tokens` | Hashed, expiring access tokens for worker paycheck views |
| `paycheck_disputes` | Worker questions or disputes linked to a payroll item/event |
| `audit_logs` | Important owner actions and security-relevant changes |

Use database constraints, foreign keys, indexes, and organization scoping. Avoid storing duplicate values unless a snapshot or audit requirement justifies it.

## 7. API Design Rules

- Use a consistent versioned prefix such as `/api/v1` for application endpoints.
- Keep router handlers small: validate the request, call a service, and return a schema.
- Put business rules in services, not in frontend code or large route handlers.
- Use Pydantic request/response schemas; do not expose SQLAlchemy objects directly.
- Return consistent error responses with useful user-facing messages and no internal stack traces.
- Enforce organization access on the backend for every organization-owned resource.
- Use idempotency/deduplication for webhook and file-import operations where duplicate delivery is possible.
- Keep API documentation generated by FastAPI accurate through schemas and route metadata. Do not add redundant manual documentation for every endpoint.

## 8. UI and Interaction Rules

- Design and verify mobile first at 375px width.
- Keep touch targets at least 44px where practical.
- Use clear labels for money, dates, worker names, status, and confidence.
- Confirm destructive or irreversible workflow actions.
- Always distinguish a prediction from an owner-confirmed financial fact.
- Use explicit review states such as Pending, Needs clarification, Confirmed, Rejected, and Reversed where relevant.
- Provide loading, error, empty, and success states for real operations.
- Do not add decorative charts, dashboards, animations, or settings that do not help the current workflow.
- Do not use fake numbers or fake success states to make an incomplete screen look functional.

## 9. Repository and Git Rules

- Keep `.env`, local databases, private uploads, generated reports, and sensitive data out of Git.
- Commit `.env.example`, not `.env`.
- Keep sample data fictitious and small.
- Use clear, focused commits after a phase or meaningful milestone.
- Do not rewrite Git history, force-push, switch branches, reset, clean, or delete files unless the user explicitly requests it.
- Do not modify unrelated files to complete a task.
- Before a destructive Git operation, stop and explain the risk.

## 10. Out of Scope Unless the User Explicitly Requests It

- Real bank-account connectivity or account aggregation.
- Automatic NEFT/UPI payments or payment initiation.
- Statutory/legal payroll certification or tax/legal advice.
- Native iOS/Android applications or Capacitor packaging.
- Multiple countries/currencies beyond a data model that does not block future support.
- Complex role hierarchies, custom workflow builders, or enterprise permissions.
- Automatic model retraining in production.
- Offline creation or synchronization of financial ledger events.
- Microservices, Kubernetes, elaborate observability stacks, or multiple databases.

## 11. Definition of Done for Every Phase

A phase is done only when all applicable items are true:

- Scope matches the phase and no later-phase feature has been added without approval.
- Code follows all rules in Section 2, including no source-code comments and no unnecessary abstractions.
- Existing patterns have been reused where appropriate.
- Database migrations are included when the schema changes.
- Tests cover normal cases, invalid inputs, permissions, and relevant edge cases.
- Formatter, linter, type checks, and tests pass, or failures are explicitly documented.
- The application still starts using the documented Windows commands.
- No secrets or sensitive real data are committed.
- Documentation is updated only where the setup, behavior, or user workflow actually changed.
- Codex provides a concise completion report and stops.

## 12. Codex Response Format After Each Task

Codex must finish each task with these headings:

1. **Implemented** — concise description of what changed.
2. **Files changed** — paths and purpose.
3. **Verification** — exact commands run and their results.
4. **Manual steps** — only actions the user must perform, such as creating a local `.env` or starting Docker Desktop.
5. **Known limitations** — anything not implemented or not verified.
6. **Next phase** — identify the next phase, but do not start it.

**Final instruction:** Build LedgerFlow carefully, in order, with correctness and simplicity ahead of speed. Never silently broaden scope. Never invent completed functionality. Stop at every phase gate and wait for the user's instruction before proceeding.
