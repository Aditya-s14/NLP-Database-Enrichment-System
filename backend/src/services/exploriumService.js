const axios = require("axios");
const logger = require("../utils/logger");

/**
 * EXPLORIUM SERVICE
 * Handles all interactions with the Explorium B2B Data API.
 *
 * API reference: https://developers.explorium.ai/
 * Auth: API_KEY header
 * Endpoints: POST /businesses, POST /prospects
 * Filter format: { "field": { "values": [...] } }
 */

const MAX_RESULTS = 3;
const EXPLORIUM_BASE_URL = "https://api.explorium.ai/v1";

class ExploriumService {
  constructor() {
    if (!process.env.EXPLORIUM_API_KEY) {
      throw new Error("EXPLORIUM_API_KEY environment variable is required");
    }
    this.apiKey = process.env.EXPLORIUM_API_KEY;
    this.httpClient = axios.create({
      baseURL: EXPLORIUM_BASE_URL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
        "API_KEY": this.apiKey,
        "Accept": "application/json",
      },
    });
  }

  /**
   * Search and enrich company data based on structured filters.
   * Endpoint: POST /businesses
   */
  async searchCompanies(filters) {
    try {
      logger.info("Searching companies via Explorium", {
        filterKeys: Object.keys(filters),
      });

      const payload = this._buildCompanyPayload(filters);
      logger.debug("Explorium company request payload", { payload: JSON.stringify(payload) });

      const response = await this.httpClient.post("/businesses", payload);

      const results = response.data?.data || [];

      const limited = results.slice(0, MAX_RESULTS);

      logger.info("Company search completed", {
        totalReturned: results.length,
        limitedTo: limited.length,
      });

      return limited.map((company) => this._normalizeCompany(company));
    } catch (error) {
      this._handleExploriumError(error, "company search");
    }
  }

  /**
   * Search and enrich prospect (person) data based on structured filters.
   * Endpoint: POST /prospects
   */
  async searchProspects(filters) {
    try {
      logger.info("Searching prospects via Explorium", {
        filterKeys: Object.keys(filters),
      });

      const payload = this._buildProspectPayload(filters);
      logger.debug("Explorium prospect request payload", { payload: JSON.stringify(payload) });

      const response = await this.httpClient.post("/prospects", payload);

      const results = response.data?.data || [];
      const limited = results.slice(0, MAX_RESULTS);

      logger.info("Prospect search completed", {
        totalReturned: results.length,
        limitedTo: limited.length,
      });

      return limited.map((prospect) => this._normalizeProspect(prospect));
    } catch (error) {
      this._handleExploriumError(error, "prospect search");
    }
  }

  /**
   * Build Explorium-compatible payload for POST /businesses.
   * Wraps filter values in { values: [...] } format as required by the API.
   */
  _buildCompanyPayload(filters) {
    const exploFilters = {};

    if (filters.linkedin_category?.length) {
      exploFilters.linkedin_category = { values: filters.linkedin_category };
    }
    if (filters.google_category?.length) {
      exploFilters.google_category = { values: filters.google_category };
    }
    if (filters.company_size?.length) {
      exploFilters.company_size = { values: filters.company_size };
    }
    if (filters.company_revenue?.length) {
      exploFilters.company_revenue = { values: filters.company_revenue };
    }
    if (filters.country_code?.length) {
      exploFilters.country_code = { values: filters.country_code };
    }

    return {
      mode: "full",
      size: MAX_RESULTS,
      page_size: MAX_RESULTS,
      page: 1,
      filters: exploFilters,
    };
  }

  /**
   * Build Explorium-compatible payload for POST /prospects.
   */
  _buildProspectPayload(filters) {
    const exploFilters = {};

    if (filters.job_level?.length) {
      exploFilters.job_level = { values: filters.job_level };
    }
    if (filters.job_department?.length) {
      exploFilters.job_department = { values: filters.job_department };
    }
    if (filters.job_title) {
      exploFilters.job_title = {
        value: filters.job_title,
        include_related_job_titles: true,
      };
    }
    if (filters.country_code?.length) {
      exploFilters.country_code = { values: filters.country_code };
    }
    if (filters.company_country_code?.length) {
      exploFilters.company_country_code = { values: filters.company_country_code };
    }
    if (filters.company_size?.length) {
      exploFilters.company_size = { values: filters.company_size };
    }
    if (filters.company_revenue?.length) {
      exploFilters.company_revenue = { values: filters.company_revenue };
    }
    if (filters.linkedin_category?.length) {
      exploFilters.linkedin_category = { values: filters.linkedin_category };
    }

    return {
      mode: "full",
      size: MAX_RESULTS,
      page_size: MAX_RESULTS,
      page: 1,
      filters: exploFilters,
    };
  }

  /**
   * Normalize raw Explorium business data into a consistent response format.
   * Field names based on actual Explorium /businesses response.
   */
  _normalizeCompany(raw) {
    return {
      type: "company",
      name: raw.name || raw.company_name || "Unknown",
      domain: raw.domain || raw.website || null,
      industry:
        raw.linkedin_category ||
        raw.google_category ||
        raw.industry ||
        null,
      revenue: raw.revenue || raw.estimated_revenue || null,
      employee_count:
        raw.number_of_employees_range ||
        raw.number_of_employees ||
        raw.employee_count ||
        null,
      country: raw.country_name || raw.country || null,
      city: raw.city || null,
      linkedin_url: raw.linkedin || raw.linkedin_url || null,
      founded_year: raw.year_founded || raw.founded_year || null,
      description: raw.description || raw.short_description || null,
      tech_stack: raw.tech_stack || raw.technologies || [],
      funding_total: raw.funding_total || raw.total_funding || null,
      funding_stage: raw.funding_stage || raw.last_funding_round || null,
      website: raw.website || raw.domain || null,
      phone: raw.phone || null,
      key_contacts: raw.key_contacts || raw.contacts || [],
      business_id: raw.business_id || null,
      raw: raw,
    };
  }

  /**
   * Normalize raw Explorium prospect data into a consistent response format.
   * Field names based on actual Explorium /prospects response.
   */
  _normalizeProspect(raw) {
    const linkedinUrl =
      raw.linkedin ||
      (raw.linkedin_url_array && raw.linkedin_url_array[0]) ||
      raw.linkedin_url ||
      null;

    return {
      type: "prospect",
      name: raw.full_name || `${raw.first_name || ""} ${raw.last_name || ""}`.trim() || "Unknown",
      first_name: raw.first_name || null,
      last_name: raw.last_name || null,
      title: raw.job_title || raw.title || null,
      department: raw.job_department_main || raw.job_department || null,
      seniority: raw.job_level_main || raw.seniority || null,
      company: raw.company_name || raw.company || null,
      company_domain: raw.company_website || raw.company_domain || null,
      company_linkedin: raw.company_linkedin || null,
      email: raw.email || raw.business_email || raw.professional_email || null,
      phone: raw.phone || raw.direct_phone || null,
      country: raw.country_name || raw.country || null,
      city: raw.city || null,
      region: raw.region_name || null,
      linkedin_url: linkedinUrl ? (linkedinUrl.startsWith("http") ? linkedinUrl : `https://${linkedinUrl}`) : null,
      skills: raw.skills || [],
      experience: raw.experience || [],
      prospect_id: raw.prospect_id || null,
      raw: raw,
    };
  }

  /**
   * Centralized error handler for Explorium API calls.
   */
  _handleExploriumError(error, context) {
    const status = error.response?.status;
    const respData = error.response?.data;
    const message = respData?.message || respData?.error || respData?.detail || error.message;

    logger.error(`Explorium ${context} failed`, {
      status,
      message,
      responseBody: JSON.stringify(respData),
      context,
    });

    if (status === 401 || status === 403) {
      throw new Error("Explorium API authentication failed. Please check API key.");
    }
    if (status === 429) {
      throw new Error("Explorium API rate limit exceeded. Please try again later.");
    }
    if (status === 400) {
      throw new Error(`Invalid filters for Explorium: ${message}`);
    }
    if (status === 404) {
      throw new Error(`Explorium endpoint not found. API may have changed.`);
    }
    if (error.code === "ECONNABORTED") {
      throw new Error("Explorium API request timed out. Please try again.");
    }

    throw new Error(`Explorium ${context} error: ${message}`);
  }
}

module.exports = ExploriumService;
