/**
 * ============================================================================
 * STEGI Architecture & Construction — Circuit Breaker Module
 * ============================================================================
 * Prevents cascading failures by stopping calls to a failing service.
 * State Machine:
 *  - CLOSED: Normal operation. Successes and failures are counted.
 *  - OPEN: Tripped. Requests fail fast with 503 or a fallback response.
 *  - HALF-OPEN: Trial period. Allows limited canary requests to test recovery.
 */

const EventEmitter = require('events');

class CircuitBreaker extends EventEmitter {
  constructor(name, options = {}) {
    super();
    this.name = name || 'default-service';
    this.failureThreshold = options.failureThreshold || 5;       // Consecutive failures to open circuit
    this.recoveryTimeout = options.recoveryTimeout || 10000;     // Time (ms) to stay in OPEN before attempting HALF-OPEN
    this.successThreshold = options.successThreshold || 2;       // Consecutive successes in HALF-OPEN to close circuit
    this.requestTimeout = options.requestTimeout || 8000;        // Max execution time per call

    this.state = 'CLOSED';                                       // 'CLOSED' | 'OPEN' | 'HALF-OPEN'
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttempt = Date.now();
    this.lastFailureTime = null;
    this.lastSuccessTime = null;
    this.totalRequests = 0;
    this.totalFailures = 0;
    this.totalRejections = 0;
  }

  /**
   * Execute an asynchronous action through the circuit breaker
   */
  async execute(action, fallback = null) {
    this.totalRequests++;

    // Check if circuit is OPEN
    if (this.state === 'OPEN') {
      if (Date.now() >= this.nextAttempt) {
        this.transitionTo('HALF-OPEN');
      } else {
        this.totalRejections++;
        this.emit('reject', { name: this.name, state: this.state });
        if (typeof fallback === 'function') {
          return await fallback(new Error(`Circuit breaker for ${this.name} is OPEN`));
        }
        const err = new Error(`Service [${this.name}] is currently unavailable (Circuit Breaker OPEN). Please retry shortly.`);
        err.status = 503;
        err.code = 'CIRCUIT_BREAKER_OPEN';
        throw err;
      }
    }

    try {
      // Execute with timeout race
      const result = await Promise.race([
        action(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Operation timed out after ${this.requestTimeout}ms`)), this.requestTimeout)
        )
      ]);

      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure(err);
      if (typeof fallback === 'function') {
        return await fallback(err);
      }
      throw err;
    }
  }

  onSuccess() {
    this.lastSuccessTime = new Date().toISOString();
    this.failureCount = 0;

    if (this.state === 'HALF-OPEN') {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.transitionTo('CLOSED');
      }
    }
    this.emit('success', { name: this.name, state: this.state });
  }

  onFailure(err) {
    this.totalFailures++;
    this.lastFailureTime = new Date().toISOString();
    this.failureCount++;

    this.emit('failure', { name: this.name, error: err.message, failureCount: this.failureCount });

    if (this.state === 'HALF-OPEN' || this.failureCount >= this.failureThreshold) {
      this.transitionTo('OPEN');
    }
  }

  transitionTo(newState) {
    const oldState = this.state;
    this.state = newState;

    if (newState === 'OPEN') {
      this.nextAttempt = Date.now() + this.recoveryTimeout;
      this.successCount = 0;
    } else if (newState === 'CLOSED') {
      this.failureCount = 0;
      this.successCount = 0;
    } else if (newState === 'HALF-OPEN') {
      this.successCount = 0;
    }

    this.emit('stateChange', { name: this.name, from: oldState, to: newState });
    console.log(`[CircuitBreaker] ${this.name}: ${oldState} -> ${newState}`);
  }

  getStatus() {
    return {
      name: this.name,
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      nextAttempt: this.state === 'OPEN' ? new Date(this.nextAttempt).toISOString() : null,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      metrics: {
        totalRequests: this.totalRequests,
        totalFailures: this.totalFailures,
        totalRejections: this.totalRejections
      }
    };
  }

  reset() {
    this.transitionTo('CLOSED');
  }
}

// Registry of Circuit Breakers by service name
const breakers = new Map();

function getCircuitBreaker(name, options) {
  if (!breakers.has(name)) {
    breakers.set(name, new CircuitBreaker(name, options));
  }
  return breakers.get(name);
}

function getAllBreakersStatus() {
  const result = {};
  for (const [name, breaker] of breakers.entries()) {
    result[name] = breaker.getStatus();
  }
  return result;
}

/**
 * Express middleware to guard a route with a Circuit Breaker
 */
function circuitBreakerMiddleware(serviceName, options = {}, fallback = null) {
  const breaker = getCircuitBreaker(serviceName, options);

  return async (req, res, next) => {
    if (breaker.state === 'OPEN' && Date.now() < breaker.nextAttempt) {
      breaker.totalRequests++;
      breaker.totalRejections++;
      if (typeof fallback === 'function') {
        return fallback(req, res);
      }
      return res.status(503).json({
        success: false,
        error: `Service '${serviceName}' is temporarily unavailable (Circuit Breaker OPEN).`,
        retryAfterMs: Math.max(0, breaker.nextAttempt - Date.now()),
        circuitState: breaker.state
      });
    }

    // Intercept finish / error to record telemetry
    const originalEnd = res.end;
    let completed = false;

    res.end = function (...args) {
      if (!completed) {
        completed = true;
        if (res.statusCode >= 500) {
          breaker.onFailure(new Error(`HTTP ${res.statusCode}`));
        } else {
          breaker.onSuccess();
        }
      }
      return originalEnd.apply(this, args);
    };

    next();
  };
}

module.exports = {
  CircuitBreaker,
  getCircuitBreaker,
  getAllBreakersStatus,
  circuitBreakerMiddleware
};
