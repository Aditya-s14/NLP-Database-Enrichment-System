# OutMate.ai – NLP Database Enrichment Demo

A full-stack application that converts natural language prompts into structured B2B data queries using **Gemini AI** and **Explorium APIs**. Users can type any free-form prompt, and the system will intelligently parse it, search for matching companies or prospects, and display enriched results.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│              React + Vite (Vercel/Netlify)                  │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Prompt Input │→ │ POST /enrich │→ │  Results Table    │  │
│  │ + Samples    │  │              │  │  + JSON Modal     │  │
│  └─────────────┘  └──────┬───────┘  └───────────────────┘  │
└──────────────────────────┼──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────┼──────────────────────────────────┐
│                        BACKEND                              │
│           Node.js + Express (Render/Railway)                │
│                          │                                  │
│              ┌───────────▼───────────┐                      │
│              │   POST /api/enrich    │                      │
│              │   1. Validate prompt  │                      │
│              │   2. → Gemini AI      │──→ Structured JSON   │
│              │   3. → Explorium API  │──→ Enriched Records  │
│              │   4. Return max 3     │                      │
│              └───────────────────────┘                      │
│                                                             │
│  Security: Helmet, CORS, Rate Limiting, Env Vars            │
│  Logging: Winston (timestamp, entity_type, result_count)    │
└─────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer       | Technology                      |
|-------------|---------------------------------|
| Frontend    | React 18, Vite, CSS-in-JS       |
| Backend     | Node.js, Express                |
| AI Model    | Google Gemini 1.5 Flash         |
| Data API    | Explorium REST API              |
| Deployment  | Vercel (FE) + Render (BE)       |

---

## Features

- **Natural Language Parsing**: Type any sales/marketing query and Gemini converts it to structured filters
- **Dual Entity Support**: Search for both companies and prospects (contacts)
- **Rich Data Enrichment**: Returns comprehensive B2B fields from Explorium
- **3-Record Limit**: Enforced at both API call and response level to conserve credits
- **Raw JSON Viewer**: Click "View JSON" on any record to inspect the full data
- **Sample Prompts**: Pre-built example queries for quick testing
- **Production Security**: Helmet, CORS whitelist, rate limiting, env-based secrets
- **Structured Logging**: Request metadata logged with Winston (never logs secrets)

---

## Project Structure

```
outmate-ai/
├── backend/
│   ├── src/
│   │   ├── index.js                  # Express server entry point
│   │   ├── routes/
│   │   │   └── enrich.js             # POST /api/enrich & GET /api/health
│   │   ├── services/
│   │   │   ├── geminiService.js       # Gemini AI prompt-to-filters
│   │   │   └── exploriumService.js    # Explorium API search + enrichment
│   │   ├── middleware/
│   │   │   └── validation.js          # Request validation
│   │   └── utils/
│   │       └── logger.js              # Winston logger config
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                    # Root component
│   │   ├── main.jsx                   # Entry point
│   │   ├── components/
│   │   │   ├── Header.jsx             # App header + branding
│   │   │   ├── PromptInput.jsx        # Textarea + sample prompts
│   │   │   ├── ResultsTable.jsx       # Data table with columns
│   │   │   ├── JsonModal.jsx          # Raw JSON viewer modal
│   │   │   ├── EmptyState.jsx         # Initial state UI
│   │   │   └── ErrorBanner.jsx        # Error display
│   │   ├── utils/
│   │   │   ├── api.js                 # Backend API client
│   │   │   └── samplePrompts.js       # Example prompts data
│   │   └── styles/
│   │       └── global.css             # Global styles + CSS vars
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## API Contract

### POST `/api/enrich`

**Request:**
```json
{
  "prompt": "Find 3 fast-growing SaaS companies in the US with 50-500 employees"
}
```

**Successful Response (200):**
```json
{
  "success": true,
  "entity_type": "company",
  "filters_used": {
    "industry": ["SaaS", "Software as a Service"],
    "employee_count_min": 50,
    "employee_count_max": 500,
    "countries": ["United States"],
    "keywords": ["fast-growing"],
    "founded_after": 2015
  },
  "result_count": 3,
  "results": [
    {
      "type": "company",
      "name": "ExampleCorp",
      "domain": "examplecorp.com",
      "industry": "SaaS",
      "revenue": "$25M",
      "employee_count": 150,
      "country": "United States",
      "linkedin_url": "https://linkedin.com/company/examplecorp",
      "founded_year": 2018,
      "tech_stack": ["React", "AWS"],
      "key_contacts": [],
      "raw": { ... }
    }
  ],
  "meta": {
    "processing_time_ms": 2340,
    "max_results": 3
  }
}
```

**Error Response (4xx/5xx):**
```json
{
  "error": true,
  "message": "Description of what went wrong",
  "error_code": "GEMINI_ERROR"
}
```

Error codes: `INVALID_PROMPT`, `EMPTY_PROMPT`, `PROMPT_TOO_SHORT`, `PROMPT_TOO_LONG`, `GEMINI_ERROR`, `EXPLORIUM_ERROR`, `AUTH_ERROR`, `RATE_LIMITED`, `INTERNAL_ERROR`

### GET `/api/health`

```json
{
  "status": "ok",
  "timestamp": "2026-01-25T10:30:00.000Z",
  "services": {
    "gemini": true,
    "explorium": true
  }
}
```

---

## Running Locally

### Prerequisites
- Node.js ≥ 18
- npm or yarn
- Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))
- Explorium API key ([Request access](https://www.explorium.ai/))

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your actual API keys

npm install
npm run dev   # Starts on http://localhost:3001
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env if backend is not on localhost:3001

npm install
npm run dev   # Starts on http://localhost:5173
```

---

## Environment Variables

### Backend
| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3001) |
| `NODE_ENV` | `development` or `production` |
| `GEMINI_API_KEY` | Google Gemini API key |
| `EXPLORIUM_API_KEY` | Explorium REST API key |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms (default: 60000) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window (default: 10) |

### Frontend
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend base URL |

---

## Sample Prompts

1. **"Find 3 fast-growing SaaS companies in the US with 50–500 employees, raising Series B or later."**
2. **"Give me 3 VPs of Sales in European fintech startups with more than 100 employees."**
3. **"Top AI infrastructure companies hiring machine learning engineers in India."**
4. **"3 marketing leaders at e-commerce brands in North America doing more than $50M in revenue."**
5. **"Cybersecurity firms with increasing web traffic and at least 200 employees."**

---

## Deployment

### Frontend (Vercel)
1. Connect GitHub repo to Vercel
2. Set root directory to `frontend`
3. Add env: `VITE_API_BASE_URL=https://your-backend.onrender.com`
4. Deploy

### Backend (Render)
1. Connect GitHub repo to Render
2. Set root directory to `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables: `GEMINI_API_KEY`, `EXPLORIUM_API_KEY`, `ALLOWED_ORIGINS`
6. Deploy

---

## Design Decisions

- **Gemini 1.5 Flash** selected for low-latency structured output with temperature=0.1 for consistency
- **Strict 3-record limit** enforced at both the API query (`page_size=3`) and response level (`slice(0, 3)`)
- **Dual normalization** paths for company vs prospect data to handle different Explorium response schemas
- **Rate limiting** (10 req/min/IP) protects both our backend and Explorium quota
- **CSS-in-JS** approach avoids build tooling complexity while keeping styles co-located with components

---

## License

Built as a project assignment for OutMate.ai.
