const express = require("express");
const GeminiService = require("../services/geminiService");
const ExploriumService = require("../services/exploriumService");
const { validateEnrichRequest } = require("../middleware/validation");
const logger = require("../utils/logger");

const router = express.Router();

// Initialize services
let geminiService;
let exploriumService;

try {
  geminiService = new GeminiService();
  exploriumService = new ExploriumService();
} catch (error) {
  logger.error("Failed to initialize services", { error: error.message });
}

/**
 * POST /api/enrich
 * Main endpoint: converts a natural language prompt into structured B2B data.
 * 
 * Flow:
 * 1. Validate prompt
 * 2. Send to Gemini → get structured filters
 * 3. Call Explorium with filters → get enriched records
 * 4. Return max 3 normalized results
 */
router.post("/enrich", validateEnrichRequest, async (req, res) => {
  const startTime = Date.now();
  const { prompt } = req.body;

  try {
    // Check services are initialized
    if (!geminiService || !exploriumService) {
      throw new Error("Backend services not properly initialized. Check API keys.");
    }

    // Step 1: Parse prompt via Gemini
    logger.info("Processing enrichment request", { promptLength: prompt.length });
    const parsed = await geminiService.parsePromptToFilters(prompt);

    // Step 2: Call Explorium based on entity type
    let results;
    if (parsed.entity_type === "prospect") {
      results = await exploriumService.searchProspects(parsed.filters);
    } else {
      results = await exploriumService.searchCompanies(parsed.filters);
    }

    const duration = Date.now() - startTime;
    logger.info("Enrichment request completed", {
      entityType: parsed.entity_type,
      resultCount: results.length,
      durationMs: duration,
    });

    // Step 3: Return structured response
    return res.json({
      success: true,
      entity_type: parsed.entity_type,
      filters_used: parsed.filters,
      result_count: results.length,
      results: results,
      meta: {
        processing_time_ms: duration,
        max_results: 3,
      },
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error("Enrichment request failed", {
      error: error.message,
      durationMs: duration,
    });

    // Determine appropriate HTTP status code
    let statusCode = 500;
    let errorCode = "INTERNAL_ERROR";

    if (error.message.includes("Gemini")) {
      statusCode = 502;
      errorCode = "GEMINI_ERROR";
    } else if (error.message.includes("Explorium")) {
      statusCode = 502;
      errorCode = "EXPLORIUM_ERROR";
    } else if (error.message.includes("authentication")) {
      statusCode = 503;
      errorCode = "AUTH_ERROR";
    }

    return res.status(statusCode).json({
      error: true,
      message: error.message,
      error_code: errorCode,
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint for monitoring and deployment verification.
 */
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      gemini: !!geminiService,
      explorium: !!exploriumService,
    },
  });
});

module.exports = router;
