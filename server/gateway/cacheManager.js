/**
 * ============================================================================
 * STEGI Architecture & Construction — Caching Module
 * ============================================================================
 * Intelligent In-Memory Response Caching with TTL, ETag, 304 Not-Modified support,
 * and automatic pattern-based cache invalidation for mutating operations.
 */

const crypto = require('crypto');

class CacheManager {
  constructor(defaultTtlSeconds = 60, maxEntries = 500) {
    this.defaultTtl = defaultTtlSeconds * 1000;
    this.maxEntries = maxEntries;
    this.store = new Map(); // key -> { data, headers, contentType, expiresAt, etag, tags }

    this.hits = 0;
    this.misses = 0;

    // Periodic sweep every 30 seconds to clean expired keys
    this.sweepTimer = setInterval(() => this.sweep(), 30 * 1000);
    if (this.sweepTimer.unref) this.sweepTimer.unref();
  }

  generateEtag(body) {
    return `"${crypto.createHash('md5').update(body).digest('hex')}"`;
  }

  sweep() {
    const now = Date.now();
    for (const [key, item] of this.store.entries()) {
      if (item.expiresAt <= now) {
        this.store.delete(key);
      }
    }
  }

  set(key, data, ttlMs, headers = {}, tags = []) {
    // If over max entries, purge oldest
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey) this.store.delete(oldestKey);
    }

    const bodyStr = typeof data === 'string' ? data : JSON.stringify(data);
    const etag = this.generateEtag(bodyStr);

    this.store.set(key, {
      data,
      bodyStr,
      headers,
      etag,
      tags: Array.isArray(tags) ? tags : [tags],
      expiresAt: Date.now() + (ttlMs || this.defaultTtl),
      createdAt: new Date().toISOString()
    });
  }

  get(key) {
    const item = this.store.get(key);
    if (!item) {
      this.misses++;
      return null;
    }

    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return item;
  }

  invalidateTag(tag) {
    let count = 0;
    for (const [key, item] of this.store.entries()) {
      if (item.tags.includes(tag) || key.includes(tag)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  invalidateAll() {
    const size = this.store.size;
    this.store.clear();
    return size;
  }

  getMetrics() {
    const total = this.hits + this.misses;
    const hitRatio = total > 0 ? ((this.hits / total) * 100).toFixed(1) + '%' : '0%';

    return {
      activeEntries: this.store.size,
      maxEntries: this.maxEntries,
      hits: this.hits,
      misses: this.misses,
      hitRatio,
      keys: Array.from(this.store.keys())
    };
  }

  /**
   * Express caching middleware for GET requests
   */
  middleware(ttlSeconds = 60, tags = []) {
    const ttlMs = ttlSeconds * 1000;

    return (req, res, next) => {
      // Only cache GET / HEAD
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }

      const cacheKey = `${req.baseUrl || ''}${req.path}?${new URLSearchParams(req.query).toString()}`;
      const cached = this.get(cacheKey);

      // Check client ETag for 304 Not Modified
      const clientEtag = req.headers['if-none-match'];

      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('ETag', cached.etag);
        res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);

        if (clientEtag && clientEtag === cached.etag) {
          return res.status(304).end();
        }

        if (typeof cached.data === 'object' && cached.data !== null) {
          return res.status(200).json(cached.data);
        } else {
          return res.status(200).send(cached.data);
        }
      }

      // Cache MISS: Intercept res.send/res.json to store the response
      res.setHeader('X-Cache', 'MISS');
      const originalJson = res.json.bind(res);
      const originalSend = res.send.bind(res);

      res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          this.set(cacheKey, body, ttlMs, {}, [...tags, req.baseUrl, req.path]);
          res.setHeader('ETag', this.generateEtag(JSON.stringify(body)));
          res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);
        }
        return originalJson(body);
      };

      res.send = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          this.set(cacheKey, body, ttlMs, {}, [...tags, req.baseUrl, req.path]);
          res.setHeader('ETag', this.generateEtag(typeof body === 'string' ? body : JSON.stringify(body)));
          res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);
        }
        return originalSend(body);
      };

      next();
    };
  }

  /**
   * Express middleware to invalidate cache on mutating methods (POST, PUT, DELETE, PATCH)
   */
  invalidationMiddleware(targetTags = []) {
    return (req, res, next) => {
      const originalEnd = res.end;
      res.end = (...args) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const tags = [...targetTags, req.baseUrl, req.path];
          tags.forEach(tag => tag && this.invalidateTag(tag));
        }
        return originalEnd.apply(res, args);
      };
      next();
    };
  }
}

// Global cache instance for STEGI Gateway
const globalCache = new CacheManager(60, 500);

module.exports = {
  CacheManager,
  globalCache
};
