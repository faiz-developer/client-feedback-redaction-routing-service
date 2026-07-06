# Client Feedback Redaction & Routing Microservice

A production-ready Node.js + Express microservice designed for highly regulated sectors like healthcare and financial technology (Fintech). This service intercepts unstructured user feedback, sanitizes high-risk Personally Identifiable Information (PII) before it touches downstream internal databases, and routes clean data to appropriate internal departments based on contextual sentiment.

---

## 🚀 Strategic Business Value

In healthcare and fintech, the exposure of unstructured PII represents a critical security and regulatory compliance risk:
* **PCI-DSS Compliance**: Sequences of 13 to 16 digits are automatically scrubbed to secure credit card details.
* **HIPAA Compliance**: Alphanumeric healthcare identifiers (Health IDs, Member/Patient registration codes) are removed to maintain strict privacy standards.
* **GDPR Enforcement**: Standard electronic contact points (emails, phone numbers) are scrubbed.
* **Decoupled Architecture**: Keeps the main consumer-facing portal clean of PII-handling logic by centralizing sanitization within a single secure microservice gateway.

---

## 🛠️ Technology Stack & Architecture

* **Runtime**: Node.js v18+ with TypeScript
* **Framework**: Express (Fast, minimalist server)
* **AI Engine**: Google Gemini API (`gemini-3.5-flash` via `@google/genai` SDK)
* **Testing Suite**: Vitest + Supertest for 100% offline-ready, lightning-fast integration testing
* **Production Bundling**: `esbuild` compiling the backend server into a single CJS bundle (`dist/server.cjs`)
* **Asset Servicing**: Vite (development mode middleware integration; serving compiled static SPAs in production)

---

## 🔒 Compliance Rules & Core Logic

### 1. High-Accuracy PII Scrubbing
* **Email Addresses**: Matches standard electronic mail formats (RFC 5322).
* **Phone Numbers**: Identifies regional and international formats including area codes, spaces, dashes, or dots.
* **Credit Cards**: Matches 13 to 16-digit payment card numbers.
* **Health IDs**: Matches healthcare systems' member, patient, and insurance registration codes.

### 2. Dual-Presence Safeguard
If a feedback submission contains *both* an email and a phone number, the microservice flags a `dualPresenceTriggered: true` audit state and independently sanitizes both elements to avoid partial leakage.

### 3. Uniform Masking Rule
Every matched PII item is replaced with the exact string `"REDACTED"`. This uniform masking prevents malicious actors from inferring the nature, brand, or length of the original data.

### 4. Hybrid Sentiment & Routing
The routing destination is mapped based on emotional tone:
* **Positive Sentiment** ➡️ `Marketing` (for reviews, praises, or testimonials).
* **Negative/Neutral Sentiment** ➡️ `Priority Support` (for complaints, defects, bugs, or questions).

The service uses a **hybrid design** to remain highly available:
1. **Google Gemini 3.5 Flash** performs advanced contextual/semantic tone evaluation when an API key is available.
2. **Local Rule-Based Keyword Scoring** handles offline requests, unit tests, and serves as an instant fallback to maintain high concurrency.

---

## 📡 API Reference

### 1. Health Check
* **Endpoint**: `GET /api/health`
* **Response (200 OK)**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-07-06T10:50:00.000Z",
    "uptime": 12.345,
    "service": "Client Feedback Redaction & Routing Microservice",
    "version": "1.0.0"
  }
  ```

### 2. Process Feedback
* **Endpoint**: `POST /api/feedback/process`
* **Request Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "text": "Terrible service! Please call me at +1-555-019-2834 or email support@myhealth.com to fix my registration MID-82749A3."
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "id": "fb_1719912345678_ab12c",
    "originalText": "Terrible service! Please call me at +1-555-019-2834 or email support@myhealth.com to fix my registration MID-82749A3.",
    "redactedText": "Terrible service! Please call me at REDACTED or email REDACTED to fix my registration REDACTED.",
    "sentiment": "negative",
    "destination": "Priority Support",
    "score": 0.95,
    "matchedTypes": ["Email", "Phone", "HealthID"],
    "redactedCount": 3,
    "dualPresenceTriggered": true,
    "timestamp": "2026-07-06T10:51:00.000Z",
    "source": "gemini"
  }
  ```

---

## 🧪 Running Automated Tests

Our test suite is 100% deterministic and runs entirely offline. Tests use **Supertest** to query the Express routes in-memory, avoiding port collision issues.

To run tests:
```bash
npm run test
```

The test cases cover:
* Credit card redaction (Payload Test)
* Blank or empty bodies validation (Edge Case Test)
* Email, phone, and Health ID redaction accuracy
* Dual-Presence compliance logic
* Positive / Negative routing rules
* History retention metrics

---

## 🚢 Render Deployment Instructions

This service includes a pre-configured `render.yaml` file to make deployment fully automated.

### Step-by-Step Guide:
1. Push your project to a **GitHub repository**.
2. Log in to your [Render Dashboard](https://dashboard.render.com).
3. Click **New** ➡️ **Blueprint**.
4. Connect your GitHub repository. Render will automatically detect the `render.yaml` configuration.
5. In the Render Dashboard under **Environment Variables / Secrets**, configure:
   * `GEMINI_API_KEY`: Your private Google AI Studio API key (keeps credentials safe, never committed to git).
   * `APP_URL`: Your deployed Render service URL.
6. Click **Deploy**. Render will build the Vite assets, package the server via `esbuild`, and boot the app on its fast, scalable host.
