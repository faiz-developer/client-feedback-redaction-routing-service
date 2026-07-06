/**
 * PII Redaction Utility
 * Provides regex-based high-accuracy PII scrubbing.
 */

// We define the regex source strings so we can create fresh instances on-demand,
// ensuring thread-safety under high-concurrency Node.js execution.
export const EMAIL_PATTERN = "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}";

// Matches international and regional formats: +1-123-456-7890, 123-456-7890, (123) 456-7890, 123.456.7890, etc.
export const PHONE_PATTERN = "(?:\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}\\b";

// Matches 13 to 16 digit credit card numbers, potentially separated by spaces or hyphens
export const CREDIT_CARD_PATTERN = "\\b(?:\\d[- ]*?){13,16}\\b";

// Matches common Health ID formats used in healthcare systems
// Supports formats like: H-12345678, MID-987654, HC-1234567, or standard alphanumeric IDs (3 letters + 8 digits e.g. ABC12345678)
export const HEALTH_ID_PATTERN = "\\b(?:H|MID|HCID|HEALTH|HC|MEMBER|PATIENT)[- ]?[A-Z0-9]{5,12}\\b|\\b[A-Z]{3}\\d{8}\\b|\\b\\d{4}-[A-Z0-9]{4}-\\d{4}\\b";

interface RedactionResult {
  redactedText: string;
  matchedTypes: string[];
  redactedCount: number;
  hasPhone: boolean;
  hasEmail: boolean;
  dualPresenceTriggered: boolean;
}

/**
 * Scrubs Personally Identifiable Information (PII) from raw text.
 * Replaces identified items with the uniform string "REDACTED" to prevent partial leakage.
 */
export function redactPII(text: string): RedactionResult {
  if (!text) {
    return {
      redactedText: "",
      matchedTypes: [],
      redactedCount: 0,
      hasPhone: false,
      hasEmail: false,
      dualPresenceTriggered: false,
    };
  }

  // Create isolated, thread-safe RegExp instances for this invocation
  const emailRegex = new RegExp(EMAIL_PATTERN, "gi");
  const phoneRegex = new RegExp(PHONE_PATTERN, "g");
  const creditCardRegex = new RegExp(CREDIT_CARD_PATTERN, "g");
  const healthIdRegex = new RegExp(HEALTH_ID_PATTERN, "gi");

  let redactedText = text;
  const matchedTypes: string[] = [];
  let redactedCount = 0;

  // Detect individual types first for tracking (stateless match checks)
  const hasEmail = emailRegex.test(text);
  const hasPhone = phoneRegex.test(text);
  const hasCreditCard = creditCardRegex.test(text);
  const hasHealthId = healthIdRegex.test(text);

  // Reset regex lastIndex to be perfectly safe
  emailRegex.lastIndex = 0;
  phoneRegex.lastIndex = 0;
  creditCardRegex.lastIndex = 0;
  healthIdRegex.lastIndex = 0;

  // Redact Emails
  if (hasEmail) {
    matchedTypes.push("Email");
    redactedText = redactedText.replace(emailRegex, () => {
      redactedCount++;
      return "[REDACTED]";
    });
  }

  // Redact Phone Numbers
  if (hasPhone) {
    matchedTypes.push("Phone");
    redactedText = redactedText.replace(phoneRegex, () => {
      redactedCount++;
      return "[REDACTED]";
    });
  }

  // Redact Credit Cards
  if (hasCreditCard) {
    matchedTypes.push("CreditCard");
    redactedText = redactedText.replace(creditCardRegex, () => {
      redactedCount++;
      return "[REDACTED]";
    });
  }

  // Redact Health IDs
  if (hasHealthId) {
    matchedTypes.push("HealthID");
    redactedText = redactedText.replace(healthIdRegex, () => {
      redactedCount++;
      return "[REDACTED]";
    });
  }

  // Dual-Presence Rule: When both phone and email are present, highlight this for compliance auditing
  const dualPresenceTriggered = hasPhone && hasEmail;

  return {
    redactedText,
    matchedTypes,
    redactedCount,
    hasPhone,
    hasEmail,
    dualPresenceTriggered,
  };
}
