import rateLimit from "express-rate-limit";

/**
 * General API rate limiter for all tRPC endpoints
 * Limits: 100 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: "Too many requests from this IP, please try again later",
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  validate: { xForwardedForHeader: false }, // Trust proxy is set in index.ts
  // Skip successful requests from counting against the limit
  skipSuccessfulRequests: false,
  // Skip failed requests from counting against the limit
  skipFailedRequests: false,
});

/**
 * Strict limiter for sensitive operations (PDF downloads, form submissions)
 * Limits: 5 requests per hour per IP
 */
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 requests per hour
  message: "Too many requests, please try again in an hour",
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  // Custom handler for when limit is exceeded
  handler: (req, res) => {
    res.status(429).json({
      error: {
        message: "Too many requests from this IP. Please try again later.",
        code: "RATE_LIMIT_EXCEEDED",
        retryAfter: res.getHeader("RateLimit-Reset"),
      },
    });
  },
});

/**
 * Auth endpoints limiter for OAuth callbacks
 * Limits: 10 requests per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per window
  message: "Too many authentication attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  // Skip successful auth requests to allow legitimate users
  skipSuccessfulRequests: true,
});
