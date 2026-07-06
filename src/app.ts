import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { redactPII } from "./utils/redactor.js";
import { analyzeSentimentAndRoute } from "./utils/sentiment.js";

interface ProcessedFeedback {
  id: string;
  originalText: string;
  redactedText: string;
  sentiment: "positive" | "negative";
  destination: "Marketing" | "Priority Support";
  score: number;
  matchedTypes: string[];
  redactedCount: number;
  dualPresenceTriggered: boolean;
  timestamp: string;
  source: "gemini" | "rules";
}

// In-memory feedback history log
const feedbackHistory: ProcessedFeedback[] = [];

const app = express();

// Middleware
app.use(express.json());

// API Endpoints

/**
 * Health Check Endpoint
 */
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: "Client Feedback Redaction & Routing Microservice",
    version: "1.0.0"
  });
});

/**
 * Process incoming customer feedback
 * Performs high-accuracy regex-based PII scrubbing and sentiment-based routing.
 */
app.post("/api/feedback/process", async (req, res) => {
  try {
    const { text } = req.body;

    // Validation
    if (text === undefined || text === null) {
      res.status(400).json({
        error: "Feedback text is required and must be a non-empty string."
      });
      return;
    }

    if (typeof text !== "string") {
      res.status(400).json({
        error: "Feedback text must be a valid string."
      });
      return;
    }

    const trimmedText = text.trim();
    if (trimmedText === "") {
      res.status(400).json({
        error: "Feedback text cannot be empty."
      });
      return;
    }

    // Step 1: PII Redaction / Scrubbing
    const redaction = redactPII(trimmedText);

    // Step 2: Sentiment-based routing (Marketing vs Priority Support)
    const sentimentRouting = await analyzeSentimentAndRoute(redaction.redactedText);

    // Construct processed feedback object
    const processedItem: ProcessedFeedback = {
      id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      originalText: trimmedText,
      redactedText: redaction.redactedText,
      sentiment: sentimentRouting.sentiment,
      destination: sentimentRouting.destination,
      score: sentimentRouting.score,
      matchedTypes: redaction.matchedTypes,
      redactedCount: redaction.redactedCount,
      dualPresenceTriggered: redaction.dualPresenceTriggered,
      timestamp: new Date().toISOString(),
      source: sentimentRouting.source
    };

    // Add to local history log (capped to last 100 items for memory safety)
    feedbackHistory.unshift(processedItem);
    if (feedbackHistory.length > 100) {
      feedbackHistory.pop();
    }

    res.status(200).json({
      success: true,
      ...processedItem
    });
  } catch (error) {
    console.error("Error processing feedback:", error);
    res.status(500).json({
      error: "Internal server error occurred while processing feedback."
    });
  }
});

/**
 * Get history of processed feedback
 */
app.get("/api/feedback/history", (req, res) => {
  res.status(200).json({
    history: feedbackHistory
  });
});

/**
 * Clear processed history
 */
app.post("/api/feedback/clear", (req, res) => {
  feedbackHistory.length = 0;
  res.status(200).json({
    success: true,
    message: "History cleared successfully."
  });
});

export { app };
export default app;
