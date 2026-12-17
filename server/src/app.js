import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import leadRoutes from "./routes/leadRoutes.js"
import authRoutes from "./routes/authRoutes.js";

import {
  notFound,
  errorHandler,
} from "./middlewares/errorMiddlewares.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

// Stricter limit on admin login attempts (brute-force protection)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many login or signup attempts. Try again later." },
});
app.use(["/api/auth/login", "/api/auth/signup"], loginLimiter);

// Stricter limit on the public lead form (spam protection)
const leadSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many submissions. Try again later." },
});
app.post(["/api/leads", "/api/leads/public"], leadSubmitLimiter);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Future Interns CRM API is running!",
  });
});


// Register API routes
app.use("/api/leads", leadRoutes);
app.use("/api/auth", authRoutes);
// 404 handler
app.use(notFound);
// Global error handler
app.use(errorHandler);

export default app;