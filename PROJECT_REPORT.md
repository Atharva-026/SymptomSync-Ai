# SymptomSync AI — Project Report

**Prepared:** 17 December 2026  
**Project:** SymptomSync AI  
**Repository:** `Atharva-026/SymptomSync-Ai`  
**Document purpose:** A detailed, report-ready description of the project's motivation, theory, system design, implemented features, development timeline, testing, limitations, and future scope.

> **Important:** This report describes the repository as inspected on 17 December 2026. A feature being present in source code does not mean it is deployed, connected to production services, clinically validated, or ready for real patient care. The application is decision-support software and is not a substitute for professional medical advice or emergency services.

## 1. Executive Summary

SymptomSync AI is a web-based telemedicine and healthcare-navigation project intended to connect patients, doctors, and family caregivers through one application. Its main capabilities include conversational symptom triage, persistent health context, medical-record storage, family permissions, doctor discovery, video appointments, cost estimates, invoices, and optional blockchain-based integrity/access logging.

The project is implemented as three cooperating parts:

1. A React single-page application for patient and doctor workflows.
2. A Node.js/Express API that handles authentication, application logic, AI requests, file processing, and persistence.
3. An optional Solidity registry deployed with Hardhat for tamper-evident metadata and access events.

MongoDB stores application records. Encrypted medical files are stored in MongoDB GridFS. Groq-hosted language models are used for conversational triage and selected provider/cost analysis. Video consultations open Jitsi Meet rooms. Email and Razorpay integrations are configurable and are not required to run the core application.

The repository history records development from an initial frontend in January 2026 to the current feature set in December 2026. The timeline in this report is reconstructed from Git commit dates and messages; it is not a deployment or production-release history.

## 2. Background and Problem Statement

Patients may have to navigate multiple disconnected services to understand symptoms, locate appropriate clinicians, book consultations, store reports, and involve caregivers. These tasks can become especially difficult for older adults, people managing chronic conditions, and families supporting relatives remotely.

The project explores whether a unified digital workflow can reduce friction by:

- Allowing patients to describe symptoms conversationally rather than relying only on a form.
- Collecting structured details where useful, such as duration, severity, and follow-up answers.
- Showing a non-diagnostic risk-oriented summary and suggested next steps.
- Making provider options and approximate costs easier to compare.
- Linking assessment information to appointment booking, with patient-controlled sharing of a doctor-facing brief.
- Keeping medical documents in a protected record vault and enabling permission-based sharing.
- Supporting family members as caregivers without treating all access as unrestricted.

These are design goals, not evidence that the project has improved clinical outcomes. No clinical trial, validation study, or regulatory assessment is included in the repository.

## 3. Project Goals and Scope

### 3.1 Goals

- Build a role-aware patient/doctor web application.
- Provide conversational AI assistance for symptom discussion and report summaries.
- Support an end-to-end consultation workflow: triage, provider/doctor selection, appointment, video room, invoice, and notification.
- Provide permissioned family assistance.
- Encrypt uploaded medical files before storage and control how decryption keys are shared.
- Offer optional blockchain anchoring without placing readable medical information on-chain.
- Keep external integrations configurable so that local development can run without every optional provider.

### 3.2 In-scope features in the repository

- Account registration/login and JWT-protected backend routes.
- Patient and doctor views.
- AI chat, follow-up questions, assessments, saved context, and report summarization.
- Hospital/provider discovery and cost-estimate endpoints.
- Medical records, encrypted file storage, short-lived share links, QR presentation/scanning UI, and family/doctor sharing.
- Family invitations, permission selection, access acceptance/rejection, and revocation.
- Appointments, doctor availability, consultations, invoices, payments, and email notifications.
- Optional EVM blockchain anchoring and verification.

### 3.3 Not established by the repository

- Clinical validation or diagnosis-grade accuracy.
- Live integration with hospital admission systems or electronic health records.
- Live nationwide provider inventory or verified live patient review feeds.
- HIPAA certification or any other stated regulatory certification.
- A production deployment, production monitoring, or uptime guarantees.
- A guaranteed secure/private video-conferencing deployment; the current client builds Jitsi Meet URLs on `meet.jit.si`.
- A complete test suite for all frontend and API behavior.

## 4. Users and Roles

### Patient

Patients can use the chat, see assessments, manage their health context, upload/view records, create share links, manage family access, book appointments, enter a video room, and view/pay invoices.

### Doctor

Doctors can maintain availability, view their appointment queue and appointment details, receive patient briefs when shared through the booking workflow, access medical records shared with them, manage consultation fees, and view earnings summaries.

### Family member/caregiver

A family member is an authenticated user linked to a patient through an invitation and explicit permissions. Depending on the permissions granted, family members can view records or assessments, manage appointments, upload records, and perform other listed caregiver functions. Access is intended to be revocable.

### Admin

The user schema defines an `admin` role, and the blockchain contract has an administrator/pauser role. The repository does not show a complete general-purpose administrative dashboard.

## 5. Theoretical Foundation

### 5.1 Clinical decision support, not diagnosis

The AI assistant is framed as an information and triage-support tool. In a typical decision-support workflow:

1. The patient describes a concern.
2. The system uses available profile and conversation context.
3. The assistant asks follow-up questions when important details are missing.
4. It generates a structured summary, possible condition categories, a risk level/score, warning signs, and next-step suggestions.
5. A qualified clinician remains responsible for confirming or rejecting the assessment.

The assistant's instructions explicitly prohibit final diagnoses and prescriptions, encourage uncertainty, and require emergency escalation language for potentially life-threatening situations. Model-generated risk scores should nevertheless be treated as uncertain output, not as calibrated clinical measurements.

### 5.2 Conversational interaction and structured output

Natural-language input lowers the need for patients to know medical terminology. The backend asks the model to return a defined JSON structure, including:

- A short patient-facing reply.
- A mode (`asking`, `assessment`, or `info`).
- Follow-up questions with single- or multi-select options.
- An emergency indicator.
- Optional assessment details, risk information, and suggested specialty.
- Patient-stated profile updates.

The backend normalizes this output before saving it. The React interface renders questions and assessment data through dedicated chat components, allowing conversational messages to also drive booking and display actions.

### 5.3 Provider ranking as multi-criteria decision analysis

The provider-ranking utility combines several criteria into a single score. The current implementation awards up to:

| Criterion | Maximum points |
|---|---:|
| Specialization match | 25 |
| Provider rating | 20 |
| NABH accreditation flag | 15 |
| Geographic proximity | 20 |
| Budget/tier match | 10 |
| Review sentiment score | 10 |
| **Maximum with a budget specified** | **100** |

Distance is calculated with the Haversine formula using latitude/longitude coordinates. A specialization map connects a body system such as cardiovascular or musculoskeletal to relevant provider specialties. Results are ordered by score and limited to the requested result count.

This is a transparent prototype ranking heuristic, not a clinically validated recommendation engine. Provider data is bundled in a local JSON file. The code labels review samples as examples and comments that real reviews would come from external sources in production; do not present this dataset as a live directory or verified review feed.

### 5.4 Cost estimation theory

The estimate endpoint combines an approximate CGHS procedure reference with an AI-generated estimate and geographic/hospital-tier context. City categories use multipliers in the current route:

- Metro: 1.3–1.5
- Tier 2: 1.0–1.2
- Tier 3: 0.7–0.9

The input can also include age, comorbidities, and hospital tier. The project includes a static CGHS-rate JSON file with procedure ranges and supporting attributes such as expected stay days. The result is only an indicative estimate; it is not a quote, insurance approval, or guaranteed treatment price.

### 5.5 Role-based access control and consent

The backend authenticates requests and applies ownership, role, family-permission, and sharing checks. Family access is modeled as an invitation with a status and granular permissions. Doctor sharing is distinct from family sharing. A doctor brief is built from the saved patient conversation and assessment and is saved only through the booking/consent-oriented workflow; the brief endpoint verifies the conversation belongs to the patient.

This architecture follows least-privilege principles in intent: users should only access records needed for their role and the permission granted. It still requires security testing and deployment controls before real-world use.

### 5.6 Envelope encryption for documents

Each uploaded record uses a random data-encryption key (DEK):

1. AES-256-GCM encrypts the file using a new random DEK and IV.
2. The authentication tag protects the ciphertext from undetected modification.
3. Only ciphertext is written to GridFS.
4. The DEK is wrapped separately for each authorized user using an HKDF-derived key based on the configured master key and user ID.
5. Authenticated additional data binds wrapped keys to the record and user.
6. Downloads must pass server access checks before a key is unwrapped and the file is decrypted.

This is envelope encryption: the master key does not encrypt each document directly. The `MASTER_KEY` must be protected and backed up; losing or changing it can make existing files unreadable.

### 5.7 Blockchain as a tamper-evident metadata layer

The optional smart contract stores encrypted-file hashes, opaque IDs, access grants, and event logs. It does not store files, file keys, names, diagnoses, or readable medical content. The backend generates opaque identifiers using HMAC and a private salt.

Blockchain writes are asynchronous through an outbox stored in MongoDB. This separates a user operation (such as uploading a record) from RPC availability. A worker sends queued writes in order, retries transient connection errors, and records permanent failures. The chain is an integrity/audit layer; the MongoDB-backed API still handles application data and file decryption.

## 6. System Architecture

```text
Patient / Doctor / Caregiver browser
        |
        | React SPA, React Router, Axios, JWT
        | Socket.IO client (notifications)
        v
Node.js / Express API
  |-- Authentication and authorization middleware
  |-- AI chat and assessments ----------> Groq API
  |-- Provider/cost endpoints ----------> local JSON + Groq
  |-- Application records --------------> MongoDB / Mongoose
  |-- Encrypted file content -----------> MongoDB GridFS
  |-- Email ----------------------------> SMTP or Brevo
  |-- Online checkout ------------------> Razorpay
  |-- Real-time notifications ----------> Socket.IO
  |-- Video-room links -----------------> Jitsi Meet
  `-- Optional chain outbox ------------> EVM RPC / Solidity registry
```

### 6.1 Frontend

The frontend is a React 19/Create React App application. React Router defines public pages, the patient dashboard, doctor dashboard, family access, and shared-record viewing. `AuthContext` manages the authenticated user and role. An Axios instance uses `REACT_APP_API_URL`, adds a bearer token from local storage, and redirects to login on HTTP 401 responses.

### 6.2 Backend

The Express service loads environment variables, verifies required encryption configuration at startup, connects to MongoDB, configures CORS, mounts API routes, initializes Socket.IO, starts appointment reminders, and starts the blockchain outbox worker after MongoDB connects.

### 6.3 Persistence

MongoDB/Mongoose stores users, assessments, appointments, conversations, patient context, medical-record metadata, invoices, access logs, and chain events. GridFS holds encrypted record bytes.

## 7. Feature Details

### 7.1 Authentication and role-aware dashboards

- Registration and login are provided by `/api/auth`.
- Passwords are hashed with bcrypt before saving.
- The backend issues JWTs, with token lifetime configured through `JWT_EXPIRE`.
- The frontend stores the JWT and current user in local storage.
- Protected frontend routes require a logged-in user and can require a role.
- Backend middleware verifies bearer tokens; sensitive routes additionally authorize roles.
- Doctor and patient records use a common user model with role-specific fields.

### 7.2 AI chat and symptom assessment

The chat is a multi-turn assistant rather than a single request/response symptom form. A patient can start a new conversation, reopen or delete prior conversations, ask a general health question, share symptom details, and import a summary from selected earlier chats.

The backend:

- Limits user messages to 2,000 characters.
- Uses the patient's age/gender and saved health context where available.
- Sends recent messages and imported context to the configured Groq model.
- Stores user and assistant messages with structured mode/questions/assessment data.
- Saves only explicitly stated health facts as patient context (conditions, medications, allergies).
- Provides endpoints to inspect and clear saved context.

The separate assessment routes also expose `/analyze` and `/risk` AI operations. The analyze prompt asks for normalized symptom text, an ICD-10-oriented concept, body system, possible conditions, score, level, recommendations, red flags, follow-up question, confidence, and a disclaimer. Its requested score bands are low 0–39, moderate 40–74, high 75–89, and emergency 90–100. These are prompt instructions, not evidence of clinical calibration.

### 7.3 PDF report analysis

The chat accepts one PDF at a time, with an 8 MB size limit. The server checks that the uploaded bytes match a PDF signature, extracts text, rejects unreadable/scanned-only or damaged content, truncates extracted text to a bounded size, and asks the AI service to summarize relevant information.

The report-analysis endpoint does not retain the original uploaded file as a chat attachment. The user can separately choose to save the report into the medical-record vault, where it follows the encrypted upload process. That distinction is important: temporary AI analysis and long-term record storage are separate actions.

### 7.4 Voice interaction

The chat supports browser speech recognition for voice input and browser speech synthesis for spoken output. Current configured language choices include English, Hindi, Marathi, and Kannada. The UI stores the selected language preference locally; audio recordings are not stored by the application. Browser support and voice availability vary by device and browser.

Speech output can include extra spoken safety text for emergency flags, risk level, recommended specialty, and red flags. Speech services are browser APIs and are not a hosted transcription service implemented by this backend.

### 7.5 Medical record vault

Patients can upload categorized records with a title, description, record date, and tags. Record types include lab report, prescription, scan, X-ray, and other. Uploads are processed in memory and saved only after encryption. The current medical-record upload middleware allows common PDF, image, and Office document types up to 10 MB and performs a content-signature check.

The backend supports:

- Listing a patient's records and viewing permitted metadata.
- Uploading records as the patient or an appropriately permitted family member.
- Downloading/decrypting records for authorized users.
- Sharing records with doctors.
- Deleting records and archiving state.
- Logging upload/view/download actions.
- Checking the file's encrypted-content hash against the optional chain registry.

The medical record model intentionally excludes wrapped keys, encryption metadata, share-link token hashes, and ciphertext identifiers from ordinary JSON responses.

### 7.6 QR codes and share links

The frontend can present generated record-share links as QR codes and scan them. The backend generates a cryptographically random token, returns a frontend URL once, stores only a hash of the token, and sets an expiry. Defaults are 24 hours; the controller constrains configured expiry to 1–72 hours. The link can be revoked. A token acts as a bearer credential, so it must be handled like a secret.

### 7.7 Family access

The patient invites an existing registered account by email and selects permissions. Depending on the patient's privacy setting, the invitation is pending approval or accepted immediately. The invited user can accept or reject a pending invitation. The system stores each relationship on both sides for patient and caregiver views.

When accepted access includes record viewing, the backend attempts to provide wrapped file keys to the caregiver and queues a patient-level blockchain grant if the chain is enabled. The permission schema and family dashboard include:

- Viewing non-private records.
- Uploading a record for the patient.
- Managing appointments.
- Viewing assessments.
- A `manageMedications` permission flag.
- An `emergencyContact` permission flag.

The repository does not include a dedicated medication data model or a complete medication-management workflow; those two items should be described as permission categories, not as a full medication or emergency-response feature.

Permission changes or revocation should remove future access. Access must be tested carefully for races, cached links, active sessions, and previously downloaded files; a system cannot revoke a file already downloaded outside the platform.

### 7.8 Provider discovery

The provider API accepts a city or latitude/longitude, optional body system, budget tier, and result limit. A static hospital dataset contains provider names, locations, coordinates, specialties, accreditation flags, ratings, bed counts, and tier labels. It calculates distance and ranks candidate providers using the criteria described in Section 5.3.

The current review text used for sentiment scoring is embedded in source as sample data. The project does not show an operational pipeline that retrieves current public reviews. AI-based sentiment may fall back to a neutral/unavailable result if the provider call fails.

### 7.9 Treatment-cost estimation

The cost endpoint accepts a procedure, city, age, comorbidities, and hospital tier. It attempts to match the procedure to the bundled CGHS reference rates and asks the language model for a JSON response with estimate context. The supplied rates are a local reference dataset and require periodic verification. Geographic tier multipliers are configured in the route.

The estimate is a planning aid. It may omit actual provider-specific pricing, insurance terms, diagnostics, complications, taxes, and changes in public rate schedules.

### 7.10 Appointments and video consultations

Patients can schedule a consultation with a doctor. The API validates the doctor account, creates a scheduled appointment, and creates an invoice from the server-side doctor fee. If invoice creation fails, the appointment is deleted to avoid an inconsistent booking without a corresponding invoice.

The appointment status model includes scheduled, in-progress, completed, and cancelled. It can also retain urgency/risk, notes, prescription text, start/end timestamps, and a room URL. The appointment is visible to the patient and doctor. Socket.IO can notify a connected doctor of a new booking and notify the opposite party of appointment status changes.

In the current booking UI, a risk score of 60 or above sets the appointment's `isUrgent` flag, and a score of 80 or above marks the linked assessment as an emergency. These are application workflow thresholds, not clinically validated thresholds.

The video implementation constructs a unique `https://meet.jit.si/...` room URL and embeds it in an iframe. The source does not provision a private Jitsi deployment or use the declared Daily packages for this video workflow. Do not describe the current implementation as HIPAA-certified or claim guaranteed end-to-end encryption without separate vendor and deployment evidence.

### 7.11 Billing and payments

An invoice is created when the appointment is booked. It includes a unique invoice number, consultation line item, total, commission percentage, platform share, doctor share, and payment status.

The current backend supports two payment paths:

- **Simulated payment:** available when Razorpay is not configured; accepts the app's listed test methods and marks the invoice paid with a simulated reference. It is not a real money transfer.
- **Razorpay checkout:** optional; backend creates a Razorpay order in INR paise, stores its order ID, and validates the HMAC signature before marking the invoice paid.

Invoice cancellation behavior is represented in the database: a pending invoice can be cancelled, and a paid invoice is marked refunded in the application's records. This is not equivalent to issuing an external payment-provider refund unless a separate provider refund operation is implemented.

Doctors can set a consultation fee within a server-enforced range. The default commission is 10% and the default consultation fee is ₹500 unless configured through environment variables or doctor-specific data.

### 7.12 Email and reminders

Email can use SMTP or the Brevo HTTPS API. Booking and payment notifications can include generated PDF invoices. Other messages cover appointment cancellation and reminders. Email failures are logged and generally do not undo the core booking/payment action.

The reminder scheduler checks appointments approximately once per minute and uses a configurable timezone offset and lead time. A database claim prevents duplicate reminders after restarts or concurrent checks.

### 7.13 Blockchain registry

The Solidity `MedicalRecordRegistry`:

- Grants the deployer admin and pauser roles and grants an operator role to the backend account.
- Registers a record ID, patient ID, encrypted-file hash, and creation time.
- Supports record-level grants (doctor or share link) and patient-level grants (caregiver).
- Supports expiry, revocation, and hash verification.
- Offers a combined access/hash check for the backend before serving a file.
- Emits access-log events.
- Can pause registrations, new grants, and logs; revocations remain allowed while paused.

The API uses the chain as a second integrity/access gate where configured. If blockchain mode is off, the standard MongoDB-backed application still runs. For local setup, Hardhat uses chain ID 31337; Sepolia and a Besu-style network can be configured by supplying RPC endpoints and keys. Production deployments must use dedicated secrets and operational key management.

## 8. Data Model

| Model | Purpose |
|---|---|
| `User` | Identity, role, contact/profile information, doctor details, family relationships, privacy settings, caregiver designation |
| `Assessment` | Patient symptoms/risk information and optional consent-based doctor brief |
| `Appointment` | Patient-doctor scheduling, status, consultation type, notes, urgency, reminders |
| `Conversation` | Chat title, message history, imported context, generated doctor brief |
| `PatientContext` | Patient-stated conditions, medications, and allergies saved across chats |
| `MedicalRecord` | Record metadata, encrypted file reference, ciphertext hash, key grants, doctor sharing, expiring links |
| `RecordAccessLog` | Record access audit details |
| `Invoice` | Consultation payment lifecycle, splits, payment references, receipts |
| `ChainEvent` | Pending/done/failed blockchain outbox event, attempts, transaction hash, last error |

## 9. API Overview

All endpoints are prefixed with `/api`. Most user routes require a JWT bearer token; sensitive routes also check role or ownership.

| Area | Route examples |
|---|---|
| Health | `GET /api/health` |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Doctors | `GET /api/doctors`, `GET /api/doctors/:id`, `PUT /api/doctors/availability` |
| Appointments | `GET/POST /api/appointments`, `GET/PUT/DELETE /api/appointments/:id` |
| Assessments | `GET/POST /api/assessments`, `POST /api/assessments/analyze`, `POST /api/assessments/risk` |
| Providers | `GET /api/providers`, `POST /api/providers/cost-estimate` |
| Chat | `POST /api/chat/message`, `POST /api/chat/report`, conversation and context endpoints |
| Family | `/api/family-access/invite`, `/respond`, `/members`, `/patients`, `/invitations`, `/permissions`, `/revoke/:familyMemberId` |
| Records | `GET/POST /api/medical-records`, `GET/DELETE /:id`, `GET /:id/file`, `POST /:id/share`, share-link endpoints |
| Finance | `/api/finance/invoices`, invoice PDF/pay/order/verify endpoints, fee and summary endpoints |

Detailed request and response schemas are defined in the route and controller files; the table above is an orientation, not a complete OpenAPI specification.

## 10. Repository Structure

```text
src/                         React frontend
  components/                Chat, medical records, family, finance, doctor, video UI
  context/                   Auth and appointment state
  hooks/                     Speech input/output hooks
  pages/                     Landing, patient, doctor, family, shared-record pages
  services/                  Frontend HTTP clients
  utils/                     Speech, video, payment, and formatting helpers
server/                      Express API
  config/                    MongoDB setup
  controllers/               Request handlers
  data/                      Hospital and CGHS JSON reference data
  middleware/                Auth, uploads, family permissions
  models/                    Mongoose persistence models
  routes/                    REST routes
  scripts/                   Backfill and standalone verification scripts
  services/                  AI, encryption, finance, email, reminders, blockchain
  socket/                    Real-time Socket.IO handlers
blockchain/                  Hardhat Solidity project
  contracts/                 MedicalRecordRegistry
  scripts/                   Deployment/event scripts
  test/                      Smart-contract tests
public/                      React static assets
build/                       Generated frontend build output
```

## 11. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router, Bootstrap/React Bootstrap, Axios, Socket.IO Client, Framer Motion, QR scanning, React Markdown |
| Backend | Node.js, Express 4, Mongoose, MongoDB, Socket.IO, Multer |
| AI | Groq SDK; `llama-3.3-70b-versatile` is the chat default |
| Security | bcrypt, JWT, Node crypto, AES-256-GCM, HKDF, HMAC, SHA-256 |
| Documents | MongoDB GridFS, PDF.js/pdf-parse, PDFKit |
| Integrations | Jitsi Meet, Nodemailer/SMTP, Brevo, optional Razorpay |
| Blockchain | Solidity 0.8.24, Hardhat, OpenZeppelin, ethers 6 |

## 12. Development Timeline

The following timeline is reconstructed from substantive Git commits visible in the repository. Dates reflect commit metadata, not necessarily the exact day work began, user testing occurred, or a feature was released.

| Date/period | Development milestone |
|---|---|
| **28 Jan 2026** | Repository initialized from Create React App; frontend foundation created. |
| **30 Jan 2026** | Initial backend server added with authentication, MongoDB connection, and Socket.IO setup; patient dashboard and appointment flow began. |
| **1 Feb 2026** | Frontend authentication and patient/doctor dashboards connected to backend doctor data. |
| **2–3 Feb 2026** | Medical-record upload/dashboard work and AI/QR-related feature commits added. |
| **7–8 Feb 2026** | Initial conversational AI integration was explored; family access, appointment booking, Jitsi video-room support, About/feedback content, and consultation bug fixes were committed. |
| **23–27 Feb 2026** | Assistant and home-page refinements, About/landing-page UI work, and an earlier AI medical-record-analysis prototype using Gemini/fallback behavior were committed. |
| **19–21 Apr 2026** | Provider discovery/ranking, ICD-10-oriented mapping, Groq analysis, geographic CGHS-based cost estimation, review-sentiment scoring, and the healthcare navigator were added in this project phase. |
| **25 Nov 2026** | Conversational assistant implementation moved away from Tambo to a direct Groq-backed chat service; chat history sidebar, structured question cards, and selected-chat context import were added. Encrypted file storage, family record viewing/uploading, expiring QR links, and dependency-free encryption/access checks were committed. |
| **26 Nov 2026** | Local Hardhat registry work was recorded. EHR record analysis was removed so the medical-record module is focused on secure storage. Consent-based doctor briefs and non-blocking booking email behavior were added. |
| **11 Dec 2026** | In-house finance with invoices, simulated payments, doctor earnings, and safer exposure of public doctor fields was committed. |
| **12 Dec 2026** | Shared visual design/landing-page refresh, Razorpay test-mode checkout with server-side signature validation, PDF report upload and structured chat summary, invoice/receipt/cancellation/reminder email flows, and voice input/output were committed. |
| **17 Dec 2026** | The README was substantially updated. This report is prepared from the repository and history available on this date. |

### Timeline interpretation

- Earlier experimental AI-on-EHR work is not the current EHR design: the November 2026 history records removal of medical-record AI analysis in favor of a secure records vault. A later report-analysis workflow is attached to chat and can optionally save the source PDF to the vault.
- Git history contains automated session/checkpoint commits in addition to feature commits. They are omitted from this summary to keep the timeline focused on user-visible milestones.
- No production release dates are asserted because deployment records are not included here.

## 13. Testing and Verification

### Smart-contract tests

`blockchain/test/MedicalRecordRegistry.test.js` tests deployment roles, record registration and duplicate rejection, zero-value validation, record-level grant/revoke/expiry, patient-level family grants, hash verification, access checks, and pause-related behavior.

Run from `blockchain/`:

```powershell
npm test
```

### Backend standalone verification scripts

The repository includes:

```powershell
node server/scripts/verify-encryption.js
node server/scripts/verify-chain-logic.js
node server/test-controller.js
node server/test-routes.js
```

These scripts exercise encryption/key wrapping and record-access behavior, blockchain queue behavior using test doubles, and route/controller loadability.

### Frontend tests

The project uses Create React App's test runner. `src/App.test.js` is still a starter-style test and should not be treated as coverage of the application workflows. Feature-level frontend tests and API integration tests are recommended.

### Suggested test plan for a formal project evaluation

1. Register a patient and a doctor; verify password hashing, JWT creation, and role restrictions.
2. Run an AI chat turn and inspect the stored structured response and patient context.
3. Submit an invalid and valid PDF; verify content-type checks, text extraction, size limits, and error responses.
4. Upload a test record; verify GridFS contains ciphertext rather than plaintext and authorized download reproduces the original bytes.
5. Test owner, uninvited user, accepted family member, doctor share, expired link, and revoked link access.
6. Book and cancel appointments; verify invoice status, email failure behavior, and notifications.
7. Test Razorpay with test credentials and invalid signatures; never use live payment keys for a demo.
8. Run the contract suite and test chain-outbox behavior with RPC unavailable and later restored.
9. Validate provider rankings and estimate outputs against reviewed sample data; do not assume model output is medically or financially accurate.

## 14. Setup and Operation Summary

### Prerequisites

- Node.js and npm.
- MongoDB local installation or MongoDB Atlas.
- Groq API key for AI endpoints.
- Optional SMTP/Brevo credentials, Razorpay test credentials, and EVM network configuration.

### Install

```powershell
npm install
cd server
npm install
cd ..\blockchain
npm install
cd ..
```

### Configure

- Root `.env`: set `REACT_APP_API_URL=http://localhost:5000/api`.
- `server/.env`: copy from `server/.env.example`; set MongoDB URI, `JWT_SECRET`, `MASTER_KEY`, and `GROQ_API_KEY`.
- Keep `BLOCKCHAIN_ENABLED=false` unless the blockchain network, contract, operator key, and salt are all configured.

Generate a master key or chain salt with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Start

In separate terminals:

```powershell
npm start
```

```powershell
cd server
npm run dev
```

Optional local blockchain:

```powershell
cd blockchain
npx hardhat node
```

See `README.md` and the environment examples for all configuration keys and deployment instructions.

## 15. Security, Privacy, and Compliance Considerations

### Security controls present in code

- Password hashing with bcrypt.
- JWT authentication and role checks.
- Explicit family permission checks.
- File upload size/type checks and content-signature validation.
- In-memory upload handling before encryption.
- Per-file AES-256-GCM encryption and key wrapping.
- Hash of encrypted file for integrity verification.
- Token hashes, not plaintext share tokens, stored for QR links.
- No static public `/uploads` route for confidential medical records.
- Optional opaque on-chain IDs and ciphertext-only hashes.
- Server-side Razorpay signature verification.

### Operational responsibilities

- Store secrets in a managed secret store, not source control.
- Back up and restrict access to `MASTER_KEY` and `CHAIN_ID_SALT`.
- Use TLS, restricted CORS, secure MongoDB access, rate limiting, monitoring, and regular dependency patching.
- Review data retention, deletion, consent, incident response, and access-audit policies.
- Assess external AI providers' data handling and contractual terms before submitting health information.
- Review Jitsi configuration, room access, recording policy, and vendor terms before real consultations.

### Compliance caveat

The project does not include evidence of HIPAA certification, clinical device clearance, formal privacy impact assessment, penetration test, or approval under applicable health-data regulations. Encryption and role checks are useful engineering controls but do not by themselves establish legal or regulatory compliance.

## 16. Known Limitations and Risks

1. **AI reliability:** model-generated triage, summary, sentiment, and cost values can be wrong, incomplete, or inconsistent. Prompts and JSON shape validation do not replace clinical validation.
2. **Provider data:** hospital data and review text are static local datasets; the sentiment component is not a live review integration.
3. **Cost data:** CGHS values and geographic multipliers are reference assumptions that require source-date validation and ongoing updates.
4. **Video hosting:** the current code constructs public Jitsi Meet room URLs; production privacy and access control need separate design and verification.
5. **Medical-file uploads:** size/type checks and encryption protect storage, but production systems should add malware scanning, stronger content handling, limits, monitoring, retention controls, and robust backup/restore.
6. **Family access complexity:** two-sided relationship data and encryption-key grants need comprehensive tests for synchronization, permission changes, concurrent updates, and revocation.
7. **Blockchain dependency:** blockchain is optional and creates additional operational requirements for operator-key management, RPC health, gas/funding, contract upgrades, and data migration.
8. **Payment semantics:** simulated payments are not real payments; marking an invoice as refunded in MongoDB does not itself execute a Razorpay refund.
9. **Testing coverage:** current committed tests cover selected contract and utility behavior; end-to-end coverage across the main application is limited.
10. **Deployment state:** the repository contains frontend build assets, but no verified production URL, uptime, monitoring, or live-service configuration is documented here.

## 17. Recommended Future Work

These items are proposals, not claims about current implementation:

- Add end-to-end tests for patient, doctor, and family workflows.
- Publish OpenAPI documentation and define request/response validation consistently.
- Use a maintained provider data source with provenance and update timestamps.
- Validate the risk-assessment workflow against qualified clinicians and representative data before any clinical use.
- Calibrate model confidence and risk thresholds; document model/version changes.
- Add clinical safety review, audit, and escalation governance.
- Add abuse protection, API rate limiting, stronger socket authentication, and observability.
- Implement external provider refund handling and payment reconciliation.
- Replace public Jitsi rooms with a deployment and authorization model appropriate to the target privacy requirements.
- Add operational encryption-key rotation, recovery procedures, and disaster-recovery tests.
- Add malware scanning and file-retention controls for uploaded medical documents.
- Create a deployment guide for frontend, API, database, email, payment, and blockchain services.
- Decide and add an explicit software license if redistribution is intended.

## 18. Glossary

| Term | Meaning |
|---|---|
| AI | Artificial intelligence; here, language-model services used for text-oriented assistance |
| API | Application Programming Interface used by the React client to communicate with Express |
| CGHS | Central Government Health Scheme rate references used as one input to cost estimates |
| DEK | Data-encryption key; a random per-file key that encrypts a medical document |
| EHR | Electronic health record; in this project, the medical-record vault and associated metadata |
| GCM | Galois/Counter Mode; authenticated encryption mode used with AES |
| GridFS | MongoDB mechanism for storing files in chunks |
| HKDF | HMAC-based Key Derivation Function used to derive wrapping keys |
| HMAC | Keyed hash used to derive opaque identifiers for blockchain operations |
| JWT | JSON Web Token used for API authentication |
| NABH | National Accreditation Board for Hospitals & Healthcare Providers |
| OCR | Optical Character Recognition; not guaranteed for scanned PDFs in the current text-extraction path |
| RBAC | Role-based access control |
| RPC | Remote Procedure Call endpoint used to communicate with an EVM blockchain |
| Triage | Initial prioritization and guidance based on reported symptoms; not a diagnosis |

## 19. Conclusion

SymptomSync AI is a full-stack prototype that brings together conversational health guidance, provider navigation, caregiver permissions, appointments, encrypted document storage, finance, notifications, and optional blockchain integrity checks. Its design emphasizes structured AI output, patient context, least-privilege sharing, and separation of encrypted files from on-chain metadata.

The repository demonstrates a substantial feature set and a clear development progression from frontend foundation to integrated services. Before deployment for real patient use, the AI behavior, provider and cost data, security controls, privacy practices, integrations, and clinical workflows require expert validation and operational hardening.

## 20. Key Implementation References

- Frontend routing: `src/App.js`
- Patient dashboard: `src/pages/PatientDashboard.jsx`
- Conversational UI: `src/components/chat/ChatAssistant.jsx`
- Chat API logic: `server/controllers/chatController.js`
- Chat model prompts and structured response handling: `server/services/chatService.js`
- Provider ranking: `server/utils/providerRanking.js`
- Provider and cost routes/data: `server/routes/providers.js`, `server/data/hospitals.json`, `server/data/cghsRates.json`
- Medical-record encryption: `server/utils/crypto.js`
- Medical-record API: `server/controllers/medicalRecordController.js`
- Access and file-key logic: `server/services/recordAccess.js`, `server/services/recordKeys.js`, `server/services/recordFiles.js`
- Family access: `server/controllers/familyAccessController.js`
- Appointment lifecycle: `server/controllers/appointmentController.js`
- Invoices and payments: `server/services/financeService.js`, `server/controllers/financeController.js`
- Email and reminders: `server/services/emailService.js`, `server/services/notifications.js`, `server/services/reminderScheduler.js`
- Blockchain contract: `blockchain/contracts/MedicalRecordRegistry.sol`
- Blockchain backend and queue: `server/services/blockchainService.js`, `server/services/chainOutbox.js`
- Contract tests: `blockchain/test/MedicalRecordRegistry.test.js`
- Environment templates: `server/.env.example`, `blockchain/.env.example`
