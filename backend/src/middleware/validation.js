const logger = require("../utils/logger");

/**
 * Middleware to validate the enrichment request body.
 * Ensures prompt is present, non-empty, and within reasonable length.
 */
function validateEnrichRequest(req, res, next) {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string") {
    logger.warn("Invalid request: missing or non-string prompt");
    return res.status(400).json({
      error: true,
      message: "A 'prompt' field (string) is required in the request body.",
      error_code: "INVALID_PROMPT",
    });
  }

  const trimmed = prompt.trim();

  if (trimmed.length === 0) {
    return res.status(400).json({
      error: true,
      message: "Prompt cannot be empty.",
      error_code: "EMPTY_PROMPT",
    });
  }

  if (trimmed.length < 10) {
    return res.status(400).json({
      error: true,
      message: "Prompt is too short. Please provide a more descriptive query (at least 10 characters).",
      error_code: "PROMPT_TOO_SHORT",
    });
  }

  if (trimmed.length > 1000) {
    return res.status(400).json({
      error: true,
      message: "Prompt is too long. Please keep it under 1000 characters.",
      error_code: "PROMPT_TOO_LONG",
    });
  }

  // Sanitize: store trimmed version
  req.body.prompt = trimmed;
  next();
}

module.exports = { validateEnrichRequest };
