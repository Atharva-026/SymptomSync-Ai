# SymptomSync AI

SymptomSync AI is a full-stack telemedicine and healthcare-navigation platform for patients, doctors, and family caregivers. It combines conversational symptom triage, clinical context capture, provider discovery, treatment-cost estimation, appointments, video consultations, family access, encrypted medical records, billing, and an optional blockchain audit trail.

> **Medical disclaimer:** SymptomSync AI provides decision support and educational information only. Its AI output does not establish a diagnosis or replace a licensed healthcare professional. Seek immediate emergency care for life-threatening symptoms.

## Table of Contents

- [Core Features](#core-features)
- [System Overview](#system-overview)
- [Technology Stack](#technology-stack)
- [Repository Layout](#repository-layout)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Optional Blockchain Setup](#optional-blockchain-setup)
- [Email, Payments, and Reminders](#email-payments-and-reminders)
- [API Reference](#api-reference)
- [Data and Security Model](#data-and-security-model)
- [Testing](#testing)
- [Maintenance Scripts](#maintenance-scripts)
- [Production Notes](#production-notes)
- [Troubleshooting](#troubleshooting)
- [Responsible AI](#responsible-ai)

## Core Features

### AI Symptom Triage

- Conversational assistant powered by Groq-hosted models
- Structured follow-up questions for missing symptom context
- Possible-condition categories, risk level, and 0-100 risk score
- Confidence, red flags, recommended specialty, and next steps
- Emergency detection and plain-language guidance
- Persistent conversations and patient health context
- PDF report import and conversation summarization
- Pre-consultation briefs generated from relevant chat history

The primary chat model is configurable through `GROQ_MODEL`; the default is `llama-3.3-70b-versatile`.

### Assessment and Provider Navigation

- Symptom analysis, ICD-10-oriented mapping, body-system classification, and red flags
- Risk assessment endpoints for standalone symptom scoring
- Hospital/provider search by city or coordinates
- Distance, rating, NABH status, specialization, and budget-tier ranking
- CGHS-based treatment-cost estimation for India
- Geographic, hospital-tier, age, and comorbidity adjustments
- Structured cost ranges and confidence-oriented output

### Appointments and Consultations

- Patient and doctor role-based dashboards
- Doctor availability and appointment management
- Patient booking, cancellation, and appointment status updates
- Pre-consultation assessment and doctor briefs
- Jitsi Meet iframe rooms for browser-based video consultations
- Appointment reminders and email confirmations

### Family Care Management

- Family-member invitations and relationship tracking
- Invitation accept/reject workflow
- Per-member permissions for records, appointments, assessments, medications, uploads, and emergency contact
- Primary caregiver designation
- Accessible-patient and family-member views
- Family-level patient access backed by the permission model

### Encrypted Medical Records

- PDF, JPEG, PNG, GIF, DOC, and DOCX uploads
- 10 MB limit for medical-record uploads
- 8 MB PDF limit for report analysis
- AES-256-GCM encryption with a fresh data-encryption key per file
- Master-key-derived, per-user key wrapping
- Ciphertext stored in MongoDB GridFS
- Owner, doctor, and family-access rules enforced by the backend
- Short-lived share links identified only by token hashes
- Doctor sharing and QR/share-link workflows
- Access revocation and link revocation
- Audit logging support

### Billing and Finance

- Automatic invoice creation for appointments
- Patient and doctor invoice views
- Manual payment recording
- Optional Razorpay order creation and signature verification
- PDF invoice downloads
- Doctor consultation-fee configuration
- Platform commission, platform share, and doctor share calculations
- Payment, booking, cancellation, and reminder email notifications

### Optional Blockchain Registry

- `MedicalRecordRegistry` Solidity contract with operator and pauser roles
- On-chain encrypted-file hashes and opaque owner IDs
- Record-level and patient-level access grants
- Expiry-aware access checks
- On-chain access-event logging when enabled
- MongoDB outbox queue with retries and permanent/transient failure handling
- Backfill script for existing records and accepted family access
- Supported networks include local Hardhat, Sepolia, and Besu-style networks

No plaintext medical data or MongoDB identifiers are written on-chain. The contract stores opaque HMAC-derived identifiers and ciphertext hashes.

## System Overview

```text
React SPA
  |  JWT, REST, Socket.IO
  v
Express API
  |-- MongoDB/Mongoose
  |-- MongoDB GridFS ciphertext
  |-- Groq AI
  |-- SMTP/Brevo email
  |-- Razorpay payments
  |-- Jitsi Meet
  `-- Optional Hardhat/EVM registry
```

The frontend is a role-aware React single-page application. The backend authenticates users with JWT, exposes REST routes, maintains real-time Socket.IO support, and stores application data in MongoDB. Medical files are encrypted in memory and stored as ciphertext in GridFS. When blockchain anchoring is enabled, the backend uses a retryable outbox to register ciphertext hashes and access decisions.

## Technology Stack

### Frontend

- React 19 and Create React App
- React Router 7
- React Bootstrap and Bootstrap 5
- Axios
- Socket.IO Client
- Framer Motion
- HTML5 QR Scanner
- React Toastify
- React Markdown
- React Icons
- Jitsi iframe embedding

### Backend

- Node.js
- Express 4
- MongoDB and Mongoose
- Groq SDK
- JWT and bcrypt
- Socket.IO
- Multer
- PDFKit
- pdf-parse and PDF.js
- Nodemailer
- Brevo HTTPS email API support
- Razorpay REST integration
- ethers 6

### Blockchain

- Solidity 0.8.24
- Hardhat
- OpenZeppelin AccessControl and Pausable
- Hardhat Toolbox

## Repository Layout

```text
symptomsync-ai/
|-- src/                         React frontend
|   |-- components/              Chat, records, family, finance, doctor, and video UI
|   |-- context/                 Auth and appointment state
|   |-- hooks/                   Speech hooks
|   |-- pages/                   Route-level dashboards
|   |-- services/                Frontend API clients
|   `-- utils/                   Formatting, speech, and video helpers
|-- server/                      Express backend
|   |-- config/                  MongoDB connection
|   |-- controllers/             Route handlers
|   |-- middleware/              JWT, upload, and family-permission checks
|   |-- models/                  Mongoose schemas
|   |-- routes/                  REST route definitions
|   |-- scripts/                 Backfill and verification utilities
|   |-- services/                AI, email, finance, encryption, and chain services
|   |-- socket/                  Socket.IO handlers
|   `-- utils/                   Crypto and file-signature utilities
|-- blockchain/
|   |-- contracts/               Registry Solidity contract
|   |-- scripts/                 Deployment and event utilities
|   |-- test/                    Hardhat contract tests
|   `-- deployments/             Generated deployment metadata
|-- public/                      Public frontend assets
|-- build/                       Generated production frontend build
|-- package.json                 Frontend dependencies and scripts
|-- server/package.json          Backend dependencies and scripts
`-- blockchain/package.json      Hardhat dependencies and scripts
```

## Common Environment Variables

- `REACT_APP_API_URL`: frontend REST API base URL
- `REACT_APP_DAILY_API_KEY`: optional legacy/client-side key; the current Jitsi video implementation does not require it
- `PORT`: Express port
- `NODE_ENV`: `development` or `production`
- `CLIENT_URL`: frontend origin used by CORS and generated links
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRE`: JWT lifetime, such as `7d`
- `MASTER_KEY`: 32-byte hex key for AES key derivation
- `GROQ_API_KEY`: Groq API key
- `GROQ_MODEL`: optional chat model override

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas
- A Groq API key for AI chat and provider/cost features
- Optional SMTP/Brevo account for email
- Optional Razorpay test credentials for payments
- Optional Node 18+ compatible Hardhat runtime for blockchain features

## Local Setup

Use three terminals in PowerShell.

### 1. Clone and install

```powershell
git clone https://github.com/Atharva-026/SymptomSync-Ai.git
cd SymptomSync-Ai
npm install
cd server
npm install
cd ..\blockchain
npm install
cd ..
```

### 2. Configure the frontend

Create or update `.env` in the repository root:

```dotenv
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

### 3. Configure the backend

Copy `server/.env.example` to `server/.env`, then set at least:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

MONGODB_URI=mongodb://127.0.0.1:27017/symptomsync
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRE=7d
MASTER_KEY=replace-with-64-random-hex-characters

GROQ_API_KEY=replace-with-your-groq-key
GROQ_MODEL=llama-3.3-70b-versatile

BLOCKCHAIN_ENABLED=false
```

Generate secrets:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

`MASTER_KEY` must remain 64 hexadecimal characters and must be backed up. Losing or changing it makes existing encrypted records unreadable.

## Environment Configuration

Create the actual secret files locally; do not commit `.env` files.

### Frontend variables

| Variable | Required | Description |
|---|---:|---|
| `REACT_APP_API_URL` | Yes | Express API base URL, ending in `/api` |
| `REACT_APP_DAILY_API_KEY` | No | Legacy value; unused by the current Jitsi implementation |
| `GENERATE_SOURCEMAP` | No | Set to `false` to reduce production source-map generation |

### Backend variables

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | API port; default `5000` |
| `NODE_ENV` | No | Development/production behavior |
| `CLIENT_URL` | No | CORS origin and frontend links; default `http://localhost:3000` |
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | JWT signing secret |
| `JWT_EXPIRE` | No | JWT lifetime passed to `jsonwebtoken` |
| `MASTER_KEY` | Yes | 64-character hex encryption master key |
| `GROQ_API_KEY` | For AI | Groq API credential |
| `GROQ_MODEL` | No | Groq model name; default `llama-3.3-70b-versatile` |
| `EMAIL_PROVIDER` | No | `smtp` or `brevo` |
| `EMAIL_HOST` | SMTP | SMTP server hostname |
| `EMAIL_PORT` | SMTP | SMTP port; default `587` |
| `EMAIL_USER` | SMTP/Brevo | SMTP username or sender address |
| `EMAIL_PASS` | SMTP | SMTP password |
| `EMAIL_FROM` | No | Sender email address |
| `EMAIL_FROM_NAME` | No | Sender name; default `SymptomSync AI` |
| `BREVO_API_KEY` | Brevo | Brevo HTTPS API key |
| `EMAIL_REDIRECT_TO` | No | Redirect all test email to one inbox |
| `RAZORPAY_KEY_ID` | Payments | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Payments | Razorpay key secret |
| `PLATFORM_COMMISSION_PERCENT` | No | Platform commission percentage |
| `DEFAULT_CONSULTATION_FEE` | No | Fallback doctor fee |
| `APP_TZ_OFFSET_MINUTES` | No | Appointment timezone offset; default `330` |
| `REMINDER_LEAD_MINUTES` | No | Reminder lead time; default `15` |
| `REMINDERS_ENABLED` | No | Set `false` to disable reminders |

### Blockchain variables

| Variable | Required when enabled | Description |
|---|---:|---|
| `BLOCKCHAIN_ENABLED` | No | Set exactly `true` to enable chain writes |
| `RPC_URL` | Yes | EVM JSON-RPC URL |
| `CHAIN_ID` | Yes | Numeric network chain ID |
| `CONTRACT_ADDRESS` | Yes | Deployed registry address |
| `OPERATOR_PRIVATE_KEY` | Yes | Backend operator account private key |
| `CHAIN_ID_SALT` | Yes | 64-character HMAC salt |
| `CHAIN_LOG_VIEWS` | No | Set `true` to log file views/downloads |

## Running the Application

### Frontend

```powershell
npm start
```

The React app runs at `http://localhost:3000`.

### Backend

```powershell
cd server
npm run dev
```

The API runs at `http://localhost:5000`. Its health endpoint is:

```text
GET http://localhost:5000/api/health
```

For a non-development backend process:

```powershell
cd server
npm start
```

### Production frontend build

```powershell
npm run build
```

The generated static application is written to `build/`.

## Optional Blockchain Setup

### Local Hardhat network

From `blockchain/`:

```powershell
npm install
npx hardhat node
```

In another terminal:

```powershell
cd blockchain
npm run deploy:local
npm run test
```

The deploy script writes `blockchain/deployments/localhost.json` and prints the contract address and chain ID.

Add these values to `server/.env`:

```dotenv
BLOCKCHAIN_ENABLED=true
RPC_URL=http://127.0.0.1:8545
CHAIN_ID=31337
CONTRACT_ADDRESS=<deployed-contract-address>
OPERATOR_PRIVATE_KEY=<Hardhat-account-1-private-key>
CHAIN_ID_SALT=<64-character-random-hex>
CHAIN_LOG_VIEWS=false
```

Generate the salt:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Back up `CHAIN_ID_SALT`. Changing it prevents the backend from reproducing existing opaque chain identifiers.

### Sepolia or Besu

Create `blockchain/.env` from `blockchain/.env.example`. Set `DEPLOYER_PRIVATE_KEY`, `OPERATOR_ADDRESS`, and the matching RPC URL. Deploy with:

```powershell
npm run deploy:sepolia
# or
npm run deploy:besu
```

For public networks, use dedicated funded keys and never reuse local development keys.

## Email, Payments, and Reminders

### Email

The backend supports SMTP and Brevo. SMTP variables are read from `server/.env`. Set `EMAIL_PROVIDER=brevo` and `BREVO_API_KEY` to use the HTTPS provider. Use `EMAIL_REDIRECT_TO` while testing to redirect all outbound mail to a single recipient.

Email is used for booking confirmations, doctor notices, cancellations, payment receipts, family invitations, and appointment reminders.

### Razorpay

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to enable hosted order creation. The backend creates orders in paise and verifies the Razorpay order/payment signature before marking an invoice paid.

### Reminders

The reminder scheduler checks scheduled appointments once per minute. It defaults to India Standard Time offset (`330` minutes) and sends reminders 15 minutes before the appointment start. Change `APP_TZ_OFFSET_MINUTES`, `REMINDER_LEAD_MINUTES`, or set `REMINDERS_ENABLED=false` as needed.

## API Reference

All API routes are prefixed with `/api`.

| Area | Methods | Example routes |
|---|---|---|
| Health | `GET` | `/api/health` |
| Authentication | `POST`, `GET` | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` |
| Doctors | `GET`, `PUT` | `/api/doctors`, `/api/doctors/:id`, `/api/doctors/availability` |
| Appointments | `GET`, `POST`, `PUT`, `DELETE` | `/api/appointments`, `/api/appointments/:id` |
| Assessments | `GET`, `POST` | `/api/assessments`, `/api/assessments/analyze`, `/api/assessments/risk` |
| Providers | `GET`, `POST` | `/api/providers`, `/api/providers/cost-estimate` |
| Chat | `POST`, `GET`, `DELETE` | `/api/chat/message`, `/api/chat/report`, `/api/chat/conversations` |
| Family access | `POST`, `GET`, `PUT`, `DELETE` | `/api/family-access/invite`, `/api/family-access/members`, `/api/family-access/revoke/:familyMemberId` |
| Medical records | `GET`, `POST`, `DELETE` | `/api/medical-records`, `/api/medical-records/:id/file`, `/api/medical-records/:id/share-link` |
| Shared records | `GET` | `/api/medical-records/share/:token`, `/api/medical-records/share/:token/file` |
| Finance | `GET`, `POST`, `PUT` | `/api/finance/invoices`, `/api/finance/invoices/:id/pay`, `/api/finance/invoices/:id/razorpay-order` |

Protected endpoints require:

```text
Authorization: Bearer <jwt>
```

The frontend stores the JWT and user information in `localStorage` and adds the bearer token through an Axios interceptor.

## Data and Security Model

### Roles

- `patient`: assessments, records, bookings, billing, and family access
- `doctor`: availability, appointments, shared records, and earnings
- `admin`: reserved role in the user model

### Medical Record Encryption

1. The plaintext upload is held in Multer memory.
2. AES-256-GCM encrypts it with a random data key.
3. The ciphertext is stored in MongoDB GridFS.
4. The data key is wrapped with a key derived from `MASTER_KEY` and the authorized user's ID.
5. The wrapped key is bound to both the user and record.
6. Downloads decrypt data only after backend access checks pass.

The record API masks encryption metadata and key material in JSON responses.

### Sharing and Revocation

- Doctor shares use stored access expiry and key grants.
- Family access uses patient-level permissions and key grants.
- QR/share links store only a token hash, never the reusable plaintext token.
- Share links expire and can be revoked.
- Decryption does not occur through public file URLs.

### Blockchain Access

When enabled, the outbox queues registration and access events. Network and RPC failures are retried. Contract reversals and invalid arguments are treated as permanent failures. The contract allows revocation while paused, but prevents normal registrations, grants, and access logs during a pause.

### Security Recommendations

- Use a unique, long `JWT_SECRET`.
- Back up `MASTER_KEY` and `CHAIN_ID_SALT` in a secrets manager.
- Do not commit private keys or `.env` files.
- Restrict MongoDB network access.
- Use HTTPS and a locked-down CORS origin in production.
- Rotate secrets that have already appeared in logs or source control.
- Review Razorpay, SMTP, Brevo, and Groq credentials before deployment.

## Testing

### Frontend test

```powershell
npm test -- --watchAll=false
```

The repository includes the Create React App test scaffold in `src/App.test.js`.

### Blockchain tests

```powershell
cd blockchain
npm test
```

The Hardhat suite covers:

- Deployment roles
- Record registration
- Duplicate and invalid registration
- Owner, family, doctor, QR/link, and stranger access
- Expiry behavior
- Revocation
- Hash verification
- Access logging
- Pause and unpause behavior

### Backend standalone checks

Run these from the repository root:

```powershell
node server/scripts/verify-encryption.js
node server/scripts/verify-chain-logic.js
node server/test-controller.js
node server/test-routes.js
```

These scripts verify encryption/access logic, blockchain backend behavior, and family route/controller loading.

## Maintenance Scripts

| Command | Purpose |
|---|---|
| `node server/scripts/createDemoDoctor.js` | Attempt to create demo doctor records |
| `node server/scripts/anchorExistingRecords.js` | Backfill blockchain records and family grants |
| `node server/scripts/migrateFamilyAccess.js` | Migrate family-access data |
| `node server/scripts/send-test-email.js <email>` | Send a test email |
| `node server/scripts/verify-encryption.js` | Exercise encryption and access logic |
| `node server/scripts/verify-chain-logic.js` | Exercise blockchain backend logic with fakes |

Run `anchorExistingRecords.js` only after enabling and configuring blockchain mode. It queues already-encrypted MongoDB records and accepted family records for chain registration.

## Production Notes

- Set `NODE_ENV=production`.
- Set `CLIENT_URL` to the exact deployed frontend origin.
- Set `REACT_APP_API_URL` to the deployed API URL.
- Set MongoDB to restrict access by IP/network and credentials.
- Use a TLS-enabled RPC endpoint for public or hosted blockchain networks.
- Keep private keys outside source control.
- Use the Brevo HTTPS email provider if SMTP egress is unavailable.
- Place the Express API behind a reverse proxy or platform-managed HTTPS endpoint.
- Preserve `MASTER_KEY` and `CHAIN_ID_SALT` across deployments and database migrations.
- The `build/` directory is a generated artifact and may be deployed to a static host.
- Monitor MongoDB, Groq API limits, email delivery, Razorpay, RPC availability, and chain outbox failures.

## Troubleshooting

### Server exits with `MASTER_KEY` missing or malformed

Set `MASTER_KEY` in `server/.env` to exactly 64 hexadecimal characters. Generate a new key with the `crypto` command in [Local Setup](#local-setup).

### Blockchain mode fails at startup

Set `BLOCKCHAIN_ENABLED=true` only after configuring `RPC_URL`, `CHAIN_ID`, `CONTRACT_ADDRESS`, `OPERATOR_PRIVATE_KEY`, and `CHAIN_ID_SALT`.

### AI features return errors

Confirm `GROQ_API_KEY` is valid and the configured `GROQ_MODEL` exists for that account.

### Frontend cannot reach the backend

Confirm `REACT_APP_API_URL=http://localhost:5000/api`, the backend is listening on port 5000, and `CLIENT_URL` matches the frontend origin.

### MongoDB does not connect

Verify `MONGODB_URI`, database credentials, Atlas IP allowlisting, and MongoDB service status.

### Email is not delivered

Check provider selection, SMTP host/port credentials, or `BREVO_API_KEY`. In test environments, set `EMAIL_REDIRECT_TO` to inspect delivery safely.

### Blockchain events remain pending or failed

Check RPC availability and operator wallet funds/balance. Use the MongoDB `ChainEvent` records to inspect `lastError`, then run `anchorExistingRecords.js` or restart the server worker.

## Responsible AI

- AI outputs are recommendations for discussion with a licensed professional, not diagnoses.
- Life-threatening symptoms should trigger immediate emergency-care escalation.
- Risk scores and cost estimates may be uncertain or incomplete.
- Provider rankings and cost estimates depend on local data and model output.
- Medical reports should be interpreted by trained clinicians.
- Confidence and red-flags should be treated as decision support, not guarantees.
- Family access is permission- and approval-driven and should remain subject to privacy controls.

## License

The repository does not currently include a license file. Confirm the intended license before redistributing or publishing this project.
