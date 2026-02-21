/**
 * API utility – handles all communication with the OutMate backend.
 * Base URL is configured via environment variable.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

/**
 * Send a natural language prompt to the enrichment endpoint.
 * @param {string} prompt - User's free-form search query
 * @returns {Object} Enrichment response with results array
 */
export async function enrichPrompt(prompt) {
  const response = await fetch(`${API_BASE}/api/enrich`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

/**
 * Check backend health status.
 * @returns {Object} Health check response
 */
export async function checkHealth() {
  const response = await fetch(`${API_BASE}/api/health`);
  return response.json();
}
