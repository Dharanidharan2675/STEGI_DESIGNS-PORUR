/**
 * ============================================================================
 * STEGI Architecture & Construction — Rate Limiter Module
 * ============================================================================
 * High-performance sliding-window in-memory rate limiter with standard HTTP headers.
 * Protects endpoints from DoS, brute force, and abuse.
 */

class RateLimiter {
  constructor(options = {}) {
    this.name = options.name || 'default-limiter';
    this.windowMs = options.windowMs || 60 * 1000;                // 1 minute default
    this.max = options.max || 100;                                // Max requests per window
    this.message = options.message || 'Too many requests. Please slow down and try again.';
    this.statusCode = options.statusCode || 429;
    this.skipSuccessfulRequests = options.skipSuccessfulRequests || false;
    this.skipFailedRequests = options.skipFailedRequests || false;

    // Storage: IP -> Array of timestamps
    this.hits = new Map();
    this.totalBlocked = 0;
    this.totalAllowed = 0;

    // Auto cleanup expired entries every 30 seconds
    this.cleanupTimer = setInterval(() => this.cleanup(), 30 * 1000);
    if (this.cleanupTimer.unref) this.cleanupTimer.unref();
  }

  getClientKey(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || '127.0.0.1';
  }

  cleanup() {
    const now = Date.now();
    const cutoff = now - this.windowMs;

    for (const [key, timestamps] of this.hits.entries()) {
      const valid = timestamps.filter(t => t > cutoff);
      if (valid.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, valid);
      }
    }
  }

  middleware() {
    return (req, res, next) => {
      const key = this.getClientKey(req);
      const now = Date.now();
      const cutoff = now - this.windowMs;

      let clientTimestamps = this.hits.get(key) || [];
      // Filter out timestamps outside the active sliding window
      clientTimestamps = clientTimestamps.filter(t => t > cutoff);

      const count = clientTimestamps.length;
      const oldestTimestamp = clientTimestamps[0] || now;
      const resetTime = Math.ceil((oldestTimestamp + this.windowMs) / 1000);
      const remaining = Math.max(0, this.max - count);

      // Set standard RFC rate-limiting headers
      res.setHeader('X-RateLimit-Limit', this.max);
      res.setHeader('X-RateLimit-Remaining', remaining);
      res.setHeader('X-RateLimit-Reset', resetTime);

      if (count >= this.max) {
        this.totalBlocked++;
        const retryAfterSeconds = Math.ceil((oldestTimestamp + this.windowMs - now) / 1000);
        res.setHeader('Retry-After', Math.max(1, retryAfterSeconds));

        return res.status(this.statusCode).json({
          success: false,
          error: this.message,
          retryAfter: `${retryAfterSeconds}s`,
          limit: this.max,
          policy: this.name
        });
      }

      // Record hit
      clientTimestamps.push(now);
      this.hits.set(key, clientTimestamps);
      this.totalAllowed++;

      next();
    };
  }

  getMetrics() {
    return {
      name: this.name,
      windowMs: this.windowMs,
      maxLimit: this.max,
      activeTrackedIps: this.hits.size,
      totalAllowed: this.totalAllowed,
      totalBlocked: this.totalBlocked
    };
  }

  resetKey(key) {
    this.hits.delete(key);
  }

  resetAll() {
    this.hits.clear();
    this.totalAllowed = 0;
    this.totalBlocked = 0;
  }
}

// Pre-configured rate limiter tiers
const limiters = {
  // Strict tier for sensitive submission forms (Enquiries, Careers)
  strict: new RateLimiter({
    name: 'Strict Intake Limiter',
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 15,                  // 15 submissions per 15 min per IP
    message: 'Too many submissions from your connection. Please wait before submitting again.'
  }),

  // Standard API tier for data endpoints
  api: new RateLimiter({
    name: 'General API Limiter',
    windowMs: 60 * 1000,      // 1 minute
    max: 120,                 // 120 requests per minute per IP
    message: 'API rate limit exceeded. Please throttle your requests.'
  }),

  // Lenient tier for health and static discovery
  public: new RateLimiter({
    name: 'Public Gateway Limiter',
    windowMs: 60 * 1000,      // 1 minute
    max: 300,                 // 300 requests per minute
    message: 'Service gateway traffic limit reached.'
  })
};

function getAllLimitersStatus() {
  const result = {};
  for (const [tier, limiter] of Object.entries(limiters)) {
    result[tier] = limiter.getMetrics();
  }
  return result;
}

module.exports = {
  RateLimiter,
  limiters,
  getAllLimitersStatus
};
