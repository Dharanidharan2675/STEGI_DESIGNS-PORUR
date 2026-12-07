/**
 * ============================================================================
 * STEGI Architecture & Construction — Reverse Proxy Module
 * ============================================================================
 * High-performance HTTP/HTTPS streaming reverse proxy.
 * Forwards requests to target microservices while managing headers, request IDs,
 * timeout boundaries, and circuit breaker health reporting.
 */

const http = require('http');
const https = require('https');
const { getCircuitBreaker } = require('./circuitBreaker');
const { loadBalancer } = require('./loadBalancer');

function proxyRequest(req, res, targetInstance, options = {}) {
  const protocol = targetInstance.protocol === 'https' ? https : http;
  const targetPort = targetInstance.port || (targetInstance.protocol === 'https' ? 443 : 80);
  const targetHost = targetInstance.host || 'localhost';
  const timeoutMs = options.timeout || 10000;
  const breaker = getCircuitBreaker(targetInstance.serviceName || 'downstream-service');

  // Track in-flight connection for Load Balancer
  const startTime = loadBalancer.trackStart(targetInstance.id);

  // Clone headers and append standard reverse-proxy tracking headers
  const headers = { ...req.headers };
  headers['x-forwarded-host'] = req.headers['host'] || targetHost;
  headers['x-forwarded-proto'] = req.protocol || 'http';
  headers['x-forwarded-for'] = req.headers['x-forwarded-for']
    ? `${req.headers['x-forwarded-for']}, ${req.ip}`
    : (req.ip || req.socket?.remoteAddress || '127.0.0.1');
  headers['x-request-id'] = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  headers['host'] = `${targetHost}:${targetPort}`;

  const proxyOptions = {
    hostname: targetHost,
    port: targetPort,
    path: req.originalUrl || req.url,
    method: req.method,
    headers: headers,
    timeout: timeoutMs
  };

  const proxyReq = protocol.request(proxyOptions, (proxyRes) => {
    // End connection tracking
    loadBalancer.trackEnd(targetInstance.id, startTime);

    if (proxyRes.statusCode >= 500) {
      breaker.onFailure(new Error(`Proxy target returned HTTP ${proxyRes.statusCode}`));
    } else {
      breaker.onSuccess();
    }

    // Forward status and headers
    res.status(proxyRes.statusCode);
    for (const [key, value] of Object.entries(proxyRes.headers)) {
      res.setHeader(key, value);
    }
    res.setHeader('X-Proxy-Target', `${targetInstance.host}:${targetInstance.port}`);
    res.setHeader('X-Reverse-Proxy', 'STEGI-Gateway-Proxy/1.0');

    // Stream response data
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    loadBalancer.trackEnd(targetInstance.id, startTime);
    breaker.onFailure(err);

    console.error(`[ReverseProxy] Error forwarding to ${targetInstance.host}:${targetPort}: ${err.message}`);

    if (!res.headersSent) {
      res.status(502).json({
        success: false,
        error: 'Bad Gateway: Downstream service unavailable or unreachable.',
        target: `${targetInstance.serviceName} (${targetHost}:${targetPort})`,
        code: 'BAD_GATEWAY'
      });
    }
  });

  proxyReq.on('timeout', () => {
    proxyReq.destroy();
    loadBalancer.trackEnd(targetInstance.id, startTime);
    breaker.onFailure(new Error('Gateway timeout'));

    if (!res.headersSent) {
      res.status(504).json({
        success: false,
        error: 'Gateway Timeout: Target service did not respond within timeout limit.',
        code: 'GATEWAY_TIMEOUT'
      });
    }
  });

  // Pipe request body if available (e.g. POST, PUT, PATCH)
  if (req.body && Object.keys(req.body).length > 0) {
    const bodyData = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    proxyReq.setHeader('content-length', Buffer.byteLength(bodyData));
    proxyReq.write(bodyData);
    proxyReq.end();
  } else {
    req.pipe(proxyReq);
  }
}

module.exports = {
  proxyRequest
};
