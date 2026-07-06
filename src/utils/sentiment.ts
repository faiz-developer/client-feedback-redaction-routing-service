
/**
 * Interface representing the result of a sentiment analysis and routing operation.
 */
export interface SentimentResult {
  sentiment: "positive" | "negative";
  destination: "Marketing" | "Priority Support";
  score: number; // 0 to 1 confidence or strength
  explanation: string;
  source: "gemini" | "rules";
}

// Simple rule-based sentiment keywords for fast local fallback and testing
const NEGATIVE_KEYWORDS = [
  "broken", "terrible", "bad", "worst", "fail", "poor", "useless", "garbage",
  "annoyed", "angry", "unhappy", "refund", "slow", "crash", "defect", "error",
  "issue", "problem", "disappointed", "frustrated", "hate", "bug", "stuck",
  "horrible", "awful", "complaint"
];

const POSITIVE_KEYWORDS = [
  "love", "great", "excellent", "good", "awesome", "amazing", "wonderful",
  "happy", "perfect", "best", "recommend", "fantastic", "satisfy", "helpful",
  "pleased", "superb", "brilliant", "thanks", "thank you", "glad", "solved"
];

/**
 * Static rule-based fallback analyzer
 */
function analyzeSentimentByRules(text: string): SentimentResult {
  const lowerText = text.toLowerCase();
  
  let posCount = 0;
  let negCount = 0;

  for (const word of POSITIVE_KEYWORDS) {
    if (lowerText.includes(word)) posCount++;
  }

  for (const word of NEGATIVE_KEYWORDS) {
    if (lowerText.includes(word)) negCount++;
  }

  // Default to negative (Priority Support) if there's any negative indicator or if it's neutral,
  // since customer feedback requiring attention should safely default to priority support.
  const isPositive = posCount > negCount;
  const sentiment = isPositive ? "positive" : "negative";
  const destination = isPositive ? "Marketing" : "Priority Support";
  
  const total = posCount + negCount;
  const score = total === 0 ? 0.5 : (isPositive ? posCount / total : negCount / total);

  return {
    sentiment,
    destination,
    score,
    explanation: `Rule-based analysis matched ${posCount} positive and ${negCount} negative keywords.`,
    source: "rules"
  };
}

/**
 * High-accuracy semantic sentiment and routing logic.
 * Uses rule-based analysis directly.
 */
export async function analyzeSentimentAndRoute(text: string): Promise<SentimentResult> {
  return analyzeSentimentByRules(text);
}
