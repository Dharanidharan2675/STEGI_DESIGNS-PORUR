const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { connectDB, getStatus } = require('./config/db');

// ============================================================================
// Enterprise Gateway & Microservice Infrastructure Modules
// ============================================================================
const { tracingMiddleware, apiGatewayRouter } = require('./gateway/apiGateway');
const { limiters } = require('./gateway/rateLimiter');
const { globalCache } = require('./gateway/cacheManager');
const { circuitBreakerMiddleware, getAllBreakersStatus } = require('./gateway/circuitBreaker');
const { serviceDiscovery } = require('./gateway/serviceDiscovery');
const { loadBalancer } = require('./gateway/loadBalancer');
const { proxyRequest } = require('./gateway/reverseProxy');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// 1. Core Middlewares
app.use(cors());
app.use(express.json({ limit: '30mb' })); // 30MB payload limit for CV uploads
app.use(express.urlencoded({ limit: '30mb', extended: true }));

// 2. Gateway Distributed Tracing Middleware (X-Request-Id, X-Gateway-Server)
app.use(tracingMiddleware);

// ============================================================================
// API Gateway Telemetry & Interactive Management Dashboard
// ============================================================================
// Visit http://localhost:5000/api/gateway/dashboard to view live status
app.use('/api/gateway', apiGatewayRouter);

// ============================================================================
// Dynamic Reverse Proxy & Load Balancer Endpoint
// Example: /api/proxy/project-service/api/projects
// Automatically selects healthy node using Load Balancer (Round-Robin/Least-Conns)
// ============================================================================
app.all('/api/proxy/:service/*', (req, res) => {
  const serviceName = req.params.service;
  const targetInstance = loadBalancer.choose(serviceName, req, 'round-robin');

  if (!targetInstance) {
    return res.status(503).json({
      success: false,
      error: `Service '${serviceName}' has no healthy instances registered in Service Discovery.`,
      availableServices: Object.keys(serviceDiscovery.getSnapshot())
    });
  }

  // Rewrite URL path removing /api/proxy/:service prefix
  const targetPath = req.originalUrl.replace(`/api/proxy/${serviceName}`, '');
  req.url = targetPath;
  req.originalUrl = targetPath;

  proxyRequest(req, res, targetInstance);
});

// ============================================================================
// API Routes Guarded by Rate Limiting, Caching & Circuit Breakers
// ============================================================================

// A. Enquiries: Strict Rate Limiting (15 / 15m) + Circuit Breaker
app.use(
  '/api/enquiries',
  limiters.strict.middleware(),
  circuitBreakerMiddleware('enquiry-service', { failureThreshold: 5, recoveryTimeout: 10000 }),
  require('./routes/enquiryRoutes')
);

// B. Careers: Strict Rate Limiting (15 / 15m) + Circuit Breaker
app.use(
  '/api/careers',
  limiters.strict.middleware(),
  circuitBreakerMiddleware('career-service', { failureThreshold: 5, recoveryTimeout: 10000 }),
  require('./routes/careerRoutes')
);

// C. Projects: General API Rate Limiting + TTL Caching (120s) + Auto-Invalidation + Circuit Breaker
app.use(
  '/api/projects',
  limiters.api.middleware(),
  globalCache.middleware(120, ['projects']),
  globalCache.invalidationMiddleware(['projects']),
  circuitBreakerMiddleware('project-service', { failureThreshold: 5, recoveryTimeout: 8000 }),
  require('./routes/projectRoutes')
);

// D. Settings: General API Rate Limiting + TTL Caching (300s) + Auto-Invalidation
app.use(
  '/api/settings',
  limiters.api.middleware(),
  globalCache.middleware(300, ['settings']),
  globalCache.invalidationMiddleware(['settings']),
  require('./routes/settingsRoutes')
);

// E. Health & Unified System Status (Gateway, Discovery, Database, Circuits)
app.get('/api/health', limiters.public.middleware(), (req, res) => {
  const healthyNodes = serviceDiscovery.getHealthyInstances('core-api').length;
  const breakers = getAllBreakersStatus();

  res.json({
    status: 'online',
    appName: 'STEGI Architecture & Construction API Gateway',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: getStatus(),
    gateway: {
      rateLimiter: 'Active (Sliding-Window)',
      caching: 'Active (In-Memory TTL + ETag)',
      loadBalancer: 'Active (Round-Robin / Least-Conns)',
      reverseProxy: 'Active (HTTP Streaming)',
      serviceDiscovery: `${healthyNodes} node(s) online`,
      circuitBreakers: breakers
    }
  });
});

// ============================================================================
// Static Assets & Production Single Page Application (SPA)
// ============================================================================

// Serve images with 1-day caching headers for maximum mobile performance
app.use('/images', express.static(path.join(__dirname, '../client/dist/images'), { maxAge: '1d' }));
app.use('/images', express.static(path.join(__dirname, '../client/public/images'), { maxAge: '1d' }));
app.use('/images', express.static(path.join(__dirname, '../images'), { maxAge: '1d' }));

// Serve compiled React frontend in production & fallback static files
const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist, { maxAge: '1d' }));
app.use(express.static(path.join(__dirname, '..'), { maxAge: '1d' }));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API route not found' });
  }
  // Prevent returning index.html for missing images or assets
  if (/\.(jpg|jpeg|png|gif|svg|webp|ico|css|js|woff2?|ttf|map)$/i.test(req.path)) {
    return res.status(404).send('Asset not found');
  }
  const indexFile = path.join(clientDist, 'index.html');
  res.sendFile(indexFile);
});

// Start Server on all network interfaces
app.listen(PORT, '0.0.0.0', () => {
  console.log('========================================================');
  console.log(`[STEGI MERN API GATEWAY] Infrastructure online on Port ${PORT}!`);
  console.log(`- Gateway Dashboard : http://localhost:${PORT}/api/gateway/dashboard`);
  console.log(`- Telemetry API     : http://localhost:${PORT}/api/gateway/status`);
  console.log(`- Computer Browser  : http://localhost:${PORT}`);
  console.log(`- Mobile Phone Link : http://192.168.31.84:${PORT}`);
  console.log('========================================================');
});
