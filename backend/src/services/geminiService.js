const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require("../utils/logger");

/**
 * GEMINI SERVICE
 * Converts natural language sales/marketing prompts into structured B2B filters
 * compatible with the Explorium API.
 *
 * The output filter schema is designed to map directly to Explorium's
 * actual filter names and value formats (alpha-2 country codes,
 * predefined company_size ranges, linkedin_category, etc.).
 */

const SYSTEM_PROMPT = `You are an expert B2B data analyst. Your job is to convert natural language sales and marketing prompts into structured JSON filters for the Explorium B2B database API.

RULES:
1. ALWAYS respond with valid JSON only. No explanations, no markdown, no code blocks.
2. Determine if the user wants "company" data or "prospect" (person/contact) data.
   - If they mention job titles, people, contacts, leaders, executives → entity_type = "prospect"
   - If they mention companies, firms, startups, organizations → entity_type = "company"
   - If ambiguous, default to "company"
3. Extract and map these filters using EXPLORIUM'S EXACT filter names and value formats:

COMPANY (entity_type = "company") FILTERS:
  - "linkedin_category": array of VALID LinkedIn industry categories (lowercase). You MUST only use values from this list:
    "software development", "financial services", "investment banking", "capital markets", "banking",
    "computer and network security", "security and investigations", "information technology & services",
    "it services and it consulting", "technology, information and internet", "internet marketplace platforms",
    "online and mail order retail", "retail", "biotechnology research", "biotechnology", "hospitals and health care",
    "medical practices", "marketing services", "advertising services", "market research",
    "telecommunications", "semiconductors", "data infrastructure and analytics",
    "venture capital and private equity principals", "insurance", "defense and space manufacturing",
    "automation machinery manufacturing", "robotics engineering", "energy technology",
    "renewable energy equipment manufacturing", "food and beverage manufacturing", "entertainment providers",
    "education", "higher education", "e-learning providers", "real estate", "construction",
    "manufacturing", "professional services", "business consulting and services"
  - "company_size": array of EXACT predefined size ranges:
    "1-10", "11-50", "51-200", "201-500", "501-1000", "1001-5000", "5001-10000", "10001+"
  - "company_revenue": array of EXACT predefined revenue ranges:
    "0-500K", "500K-1M", "1M-5M", "5M-10M", "10M-25M", "25M-75M", "75M-200M",
    "200M-500M", "500M-1B", "1B-10B", "10B-100B"
  - "country_code": array of ISO alpha-2 country codes (lowercase), e.g. ["us", "de", "gb"]

PROSPECT (entity_type = "prospect") FILTERS:
  - "job_level": array from THESE values only:
    "junior", "non-managerial", "senior non-managerial", "manager", "senior manager",
    "director", "vice president", "c-suite", "partner", "owner", "founder", "president",
    "board member", "advisor", "freelancer"
  - "job_department": array from THESE values only:
    "sales", "marketing", "engineering", "finance", "human resources", "operations",
    "legal", "IT", "data", "product", "design", "support", "logistics",
    "c-suite", "R&D", "strategy", "customer success", "administration", "security",
    "healthcare", "manufacturing", "procurement", "partnerships", "creative", "education"
  - "job_title": a single string for specific title matching, e.g. "VP Sales"
  - "company_country_code": array of ISO alpha-2 codes (lowercase) for company HQ country
  - "country_code": array of ISO alpha-2 codes (lowercase) for prospect's own location
  - "company_size": same predefined ranges as above
  - "company_revenue": same predefined ranges as above
  - "linkedin_category": same VALID categories as above (for filtering by company industry)

MAPPING GUIDELINES (use ONLY valid linkedin_category values from the list above):
- "SaaS" or "Software" → linkedin_category: ["software development", "technology, information and internet"]
- "fintech" → linkedin_category: ["financial services", "capital markets", "banking"]
- "cybersecurity" → linkedin_category: ["computer and network security", "security and investigations"]
- "e-commerce" → linkedin_category: ["online and mail order retail", "internet marketplace platforms", "retail"]
- "AI" or "artificial intelligence" → linkedin_category: ["software development", "data infrastructure and analytics", "technology, information and internet"]
- "healthcare" → linkedin_category: ["hospitals and health care", "biotechnology", "medical practices"]
- "infrastructure" → linkedin_category: ["software development", "it services and it consulting", "data infrastructure and analytics"]
- "VP Sales", "sales leaders" → job_level: ["vice president", "director"], job_department: ["sales"]
- "marketing leaders" → job_level: ["vice president", "director", "c-suite"], job_department: ["marketing"]
- "US" / "United States" / "America" → country_code or company_country_code: ["us"]
- "Europe" / "European" → country_code or company_country_code: ["gb", "de", "fr", "nl", "se", "ch"]
- "North America" → country_code or company_country_code: ["us", "ca"]
- "India" → country_code or company_country_code: ["in"]
- "50-500 employees" → company_size: ["51-200", "201-500"]
- "more than 100 employees" → company_size: ["51-200", "201-500", "501-1000", "1001-5000", "5001-10000", "10001+"]
- "at least 200 employees" → company_size: ["201-500", "501-1000", "1001-5000", "5001-10000", "10001+"]
- "revenue > $50M" → company_revenue: ["75M-200M", "200M-500M", "500M-1B", "1B-10B", "10B-100B"]
- "fast-growing" or "startups" → company_size: ["11-50", "51-200", "201-500"]

CRITICAL: Never invent linkedin_category values. Only use the exact values from the valid list above.

RESPONSE FORMAT (strict JSON):
{
  "entity_type": "company" or "prospect",
  "filters": { ... only include filters that are relevant to the query ... }
}

Only include filter fields that are actually mentioned or clearly implied by the prompt. Do not add empty arrays or null values.`;

class GeminiService {
  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.1,
        topP: 0.8,
        maxOutputTokens: 8192,
      },
    });
  }

  /**
   * Parse a natural language prompt into structured Explorium-compatible filters.
   * @param {string} prompt - The user's natural language query
   * @returns {Object} Parsed filters with entity_type and filter parameters
   */
  async parsePromptToFilters(prompt) {
    try {
      logger.info("Calling Gemini to parse prompt", {
        promptLength: prompt.length,
      });

      const chat = this.model.startChat({
        history: [
          { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
          { role: "model", parts: [{ text: '{"acknowledged": true}' }] },
        ],
      });

      const result = await chat.sendMessage(
        `Convert this prompt to structured B2B filters:\n\n"${prompt}"`
      );

      const responseText = result.response.text().trim();

      const cleanedResponse = responseText
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/gi, "")
        .trim();

      logger.debug("Gemini raw response", { response: cleanedResponse });

      const parsed = JSON.parse(cleanedResponse);

      if (
        !parsed.entity_type ||
        !["company", "prospect"].includes(parsed.entity_type)
      ) {
        throw new Error("Invalid entity_type from Gemini response");
      }
      if (!parsed.filters || typeof parsed.filters !== "object") {
        throw new Error("Missing or invalid filters from Gemini response");
      }

      logger.info("Gemini parsing successful", {
        entityType: parsed.entity_type,
        filterCount: Object.keys(parsed.filters).length,
      });

      return parsed;
    } catch (error) {
      logger.error("Gemini parsing failed", {
        error: error.message,
        promptLength: prompt.length,
      });

      if (error instanceof SyntaxError) {
        throw new Error(
          "Failed to parse Gemini response as valid JSON. Please try rephrasing your query."
        );
      }
      if (error.message?.includes("API key")) {
        throw new Error(
          "Gemini API authentication failed. Please check API key configuration."
        );
      }
      throw new Error(`Gemini processing error: ${error.message}`);
    }
  }
}

module.exports = GeminiService;
