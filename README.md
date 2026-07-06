# Client Feedback Redaction & Routing Microservice

A production-ready **Node.js + Express** microservice that automatically detects and redacts Personally Identifiable Information (PII) from customer feedback before routing the sanitized feedback to the appropriate department based on sentiment.

This project was developed as part of a backend engineering assignment focused on secure data processing, API development, automated testing, and cloud deployment.

---

# Features

- Detects and redacts sensitive information using **Regex**
  - Email Addresses
  - Phone Numbers
  - Credit Card Numbers
  - Health IDs

- Replaces all detected PII with:

```
[REDACTED]
```

- Performs rule-based sentiment analysis

- Automatically routes feedback to:
  - ✅ Marketing (Positive)
  - ✅ Priority Support (Negative)
  - ✅ General (Neutral)

- Input validation and proper error handling

- Integration tested using **Vitest** and **Supertest**

- Production-ready deployment on **Render**

---

# Business Problem

Organizations in healthcare and fintech receive thousands of customer feedback submissions every day.

These submissions may contain sensitive Personally Identifiable Information (PII) such as:

- Email addresses
- Phone numbers
- Credit card numbers
- Health IDs

Storing this information without sanitization creates security, privacy, and compliance risks.

This microservice ensures that all sensitive information is removed before the feedback is processed or stored.

---

# Technology Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | REST API |
| TypeScript | Backend Development |
| React | Frontend Interface |
| Vite | Frontend Build Tool |
| Regex | PII Detection & Redaction |
| Vitest | Unit & Integration Testing |
| Supertest | API Testing |
| Render | Deployment |
| GitHub | Version Control |

---

# Project Structure

```
.
├── src
│   ├── app.ts
│   ├── App.tsx
│   ├── utils
│   │   ├── redactor.ts
│   │   └── sentiment.ts
│   └── tests
│       └── microservice.test.ts
│
├── server.ts
├── package.json
├── render.yaml
├── README.md
└── tsconfig.json
```

---

# API Endpoints

## Health Check

### Request

```
GET /api/health
```

### Response

```json
{
  "status": "ok",
  "service": "Client Feedback Redaction & Routing Microservice",
  "version": "1.0.0"
}
```

---

## Process Feedback

### Request

```
POST /api/feedback/process
```

### Headers

```
Content-Type: application/json
```

### Request Body

```json
{
  "text": "My email is john@example.com and my phone number is 9876543210. This service is terrible."
}
```

### Response

```json
{
  "success": true,
  "originalText": "My email is john@example.com and my phone number is 9876543210. This service is terrible.",
  "redactedText": "My email is [REDACTED] and my phone number is [REDACTED]. This service is terrible.",
  "sentiment": "negative",
  "destination": "Priority Support",
  "matchedTypes": [
    "Email",
    "Phone"
  ],
  "redactedCount": 2
}
```

---

# PII Redaction Rules

The microservice detects and redacts:

| PII Type | Example |
|----------|---------|
| Email | john@example.com |
| Phone Number | +91 9876543210 |
| Credit Card | 4111111111111111 |
| Health ID | MID-82749A3 |

Every detected value is replaced with:

```
[REDACTED]
```

---

# Sentiment Routing

The application performs lightweight keyword-based sentiment analysis.

### Positive Keywords

- good
- excellent
- amazing
- happy
- love
- satisfied

Destination:

```
Marketing
```

---

### Negative Keywords

- bad
- terrible
- poor
- complaint
- disappointed
- worst

Destination:

```
Priority Support
```

---

### Neutral Feedback

Destination:

```
General
```

---

# Running Locally

## Clone Repository

```bash
git clone https://github.com/faiz-developer/client-feedback-redaction-routing-service.git
```

## Install Dependencies

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

Server starts at

```
http://localhost:3000
```

---

# Running Tests

Execute:

```bash
npm test
```

The project uses:

- Vitest
- Supertest

The test suite validates:

- Health endpoint
- Credit card redaction
- Email redaction
- Phone number redaction
- Health ID redaction
- Multiple PII redaction
- Sentiment routing
- Input validation
- History endpoint

---

# Build Project

```bash
npm run build
```

---

# Deployment

The application is deployed on **Render**.

### Live Application

https://shieldcore-redactor-service.onrender.com/

---

# Source Code

GitHub Repository

https://github.com/faiz-developer/client-feedback-redaction-routing-service

---

# Assignment Workflow

This project was completed using the following workflow:

1. NotebookLM
   - Business Requirements Document (BRD)
   - Requirement Analysis

2. Google AI Studio
   - Initial project scaffolding

3. AntiGravity IDE
   - Code refinement
   - Removed Google Gemini dependency
   - Implemented regex-based PII redaction
   - Implemented rule-based sentiment analysis

4. Vitest + Supertest
   - Integration testing
   - Validation testing

5. GitHub
   - Version control

6. Render
   - Production deployment

---

# Test Status

All automated tests are passing.

```
Test Files: 1 passed

Tests: 12 passed (12)

Build: Successful

Deployment: Successful
```

---

# Author

**Mohd Faiz**

Software Developer

GitHub:
https://github.com/faiz-developer