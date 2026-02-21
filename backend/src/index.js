require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");
const enrichRoutes = require("./routes/enrich");

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security Middleware ───────────────────────────────────────
app.use(helmet());

// ─── CORS Configuration ───────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, health checks)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      logger.warn("CORS blocked request from origin", { origin });
      return callback(new Error("Not allowed by CORS"), false);
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

// ─── Rate Limiting ────────────────────────────────────────────
// Max 10 requests per IP per minute (configurable via env)
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: true,
    message: "Too many requests. Please wait a moment and try again.",
    error_code: "RATE_LIMITED",
  },
  handler: (req, res, next, options) => {
    logger.warn("Rate limit exceeded", { ip: req.ip });
    res.status(429).json(options.message);
  },
});

app.use("/api/", limiter);

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));

// ─── Request Logging ──────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    logger.info(`${req.method} ${req.path}`, {
      status: res.statusCode,
      durationMs: Date.now() - start,
      ip: req.ip,
    });
  });
  next();
});

// ─── API Routes ───────────────────────────────────────────────
app.use("/api", enrichRoutes);

// ─── Root Route ───────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    name: "OutMate NLP Enrichment API",
    version: "1.0.0",
    endpoints: {
      health: "GET /api/health",
      enrich: "POST /api/enrich",
    },
    documentation: "See README.md for full API documentation",
  });
});

// ─── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `Route ${req.method} ${req.path} not found`,
    error_code: "NOT_FOUND",
  });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error("Unhandled error", { error: err.message, stack: err.stack });
  res.status(500).json({
    error: true,
    message: "An unexpected error occurred.",
    error_code: "INTERNAL_ERROR",
  });
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`OutMate Enrichment API running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || "development"}`);
  logger.info(`Allowed origins: ${allowedOrigins.join(", ")}`);
});

module.exports = app;
