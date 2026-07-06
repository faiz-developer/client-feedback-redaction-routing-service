import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../app.js";

describe("Client Feedback Redaction & Routing Microservice", () => {
  
  // Clear history before each test to guarantee test isolation
  beforeEach(async () => {
    await request(app).post("/api/feedback/clear");
  });

  describe("GET /api/health", () => {
    it("should return 200 OK and health status", async () => {
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("status", "ok");
      expect(res.body).toHaveProperty("service");
      expect(res.body).toHaveProperty("version");
    });
  });

  describe("PII Redaction & Sanitization (POST /api/feedback/process)", () => {
    
    // BRD requirement: Payload Test with 16-digit Credit Card number
    it("should redact a 16-digit credit card number and return 200 OK with [REDACTED] text", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "My card number is 1234-5678-9012-3456, please charge $50." });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("success", true);
      expect(res.body.redactedText).toContain("[REDACTED]");
      expect(res.body.redactedText).not.toContain("1234-5678-9012-3456");
      expect(res.body.matchedTypes).toContain("CreditCard");
      expect(res.body.redactedCount).toBeGreaterThanOrEqual(1);
    });

    it("should redact email addresses", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "Hello, my email is test.user@gmail.com. Please write back." });

      expect(res.status).toBe(200);
      expect(res.body.redactedText).toContain("[REDACTED]");
      expect(res.body.redactedText).not.toContain("test.user@gmail.com");
      expect(res.body.matchedTypes).toContain("Email");
    });

    it("should redact phone numbers in multiple formats", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "You can reach me at +1 (555) 019-2834 or 555.019.2834." });

      expect(res.status).toBe(200);
      expect(res.body.redactedText).toContain("[REDACTED]");
      expect(res.body.redactedText).not.toContain("555-019-2834");
      expect(res.body.matchedTypes).toContain("Phone");
    });

    it("should redact health ID alphanumeric identifiers", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "My patient registration code is MID-82749A3." });

      expect(res.status).toBe(200);
      expect(res.body.redactedText).toContain("[REDACTED]");
      expect(res.body.redactedText).not.toContain("MID-82749A3");
      expect(res.body.matchedTypes).toContain("HealthID");
    });

    // BRD requirement: Dual-Presence Rule
    it("should trigger dual-presence logic and redact both independently when email and phone are present", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "Contact details: phone is 555-019-2834 and email is contact@me.com." });

      expect(res.status).toBe(200);
      expect(res.body.redactedText).toContain("[REDACTED]");
      expect(res.body.redactedText).not.toContain("555-019-2834");
      expect(res.body.redactedText).not.toContain("contact@me.com");
      expect(res.body.matchedTypes).toContain("Email");
      expect(res.body.matchedTypes).toContain("Phone");
      expect(res.body.dualPresenceTriggered).toBe(true);
    });

    it("should consistently redact using [REDACTED] for both single and multiple PII categories", async () => {
      const res1 = await request(app)
        .post("/api/feedback/process")
        .send({ text: "My card number is 1234-5678-9012-3456." });
      expect(res1.status).toBe(200);
      expect(res1.body.redactedText).toBe("My card number is [REDACTED].");

      const res2 = await request(app)
        .post("/api/feedback/process")
        .send({ text: "Contact details: phone is 555-019-2834 and email is contact@me.com." });
      expect(res2.status).toBe(200);
      expect(res2.body.redactedText).toBe("Contact details: phone is [REDACTED] and email is [REDACTED].");
    });
  });

  describe("Sentiment Routing Logic", () => {
    it("should route negative customer feedback to Priority Support", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "Your app is broken and slow. Terrible experience!" });

      expect(res.status).toBe(200);
      expect(res.body.sentiment).toBe("negative");
      expect(res.body.destination).toBe("Priority Support");
    });

    it("should route positive customer feedback to Marketing", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: "I love your product! Excellent service and very helpful staff." });

      expect(res.status).toBe(200);
      expect(res.body.sentiment).toBe("positive");
      expect(res.body.destination).toBe("Marketing");
    });
  });

  describe("Validation & Error Handling (POST /api/feedback/process)", () => {
    
    // BRD requirement: Edge Case Test (empty body or blank)
    it("should return 400 Bad Request if the feedback body text is blank or missing", async () => {
      const res1 = await request(app)
        .post("/api/feedback/process")
        .send({ text: "" });

      expect(res1.status).toBe(400);
      expect(res1.body).toHaveProperty("error");

      const res2 = await request(app)
        .post("/api/feedback/process")
        .send({});

      expect(res2.status).toBe(400);
      expect(res2.body).toHaveProperty("error");
    });

    it("should return 400 Bad Request if text is not a string", async () => {
      const res = await request(app)
        .post("/api/feedback/process")
        .send({ text: 12345 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
    });
  });

  describe("History & Audit Trail (GET /api/feedback/history)", () => {
    it("should store processed history successfully", async () => {
      // Process some items
      await request(app)
        .post("/api/feedback/process")
        .send({ text: "I love this product!" });

      await request(app)
        .post("/api/feedback/process")
        .send({ text: "This item is broken. Email is support@me.com." });

      const res = await request(app).get("/api/feedback/history");
      expect(res.status).toBe(200);
      expect(res.body.history).toHaveLength(2);
      expect(res.body.history[0].originalText).toBe("This item is broken. Email is support@me.com.");
      expect(res.body.history[0].redactedText).toContain("[REDACTED]");
      expect(res.body.history[1].originalText).toBe("I love this product!");
    });
  });
});
