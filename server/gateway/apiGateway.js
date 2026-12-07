/**
 * ============================================================================
 * STEGI Architecture & Construction — Central API Gateway
 * ============================================================================
 * Orchestrates:
 *  1. Rate Limiting (Sliding Window per IP)
 *  2. Response Caching (In-memory TTL + ETag)
 *  3. Load Balancing (Round-Robin & Least Connections)
 *  4. Reverse Proxying (Forwarding with streaming headers & body)
 *  5. API Gateway (Path Routing, Request ID Tracing & Error Normalization)
 *  6. Server Discovery (Dynamic service registry & health checks)
 *  7. Circuit Breaker (State-machine protection with fallbacks)
 */

const express = require('express');
const crypto = require('crypto');
const { limiters, getAllLimitersStatus } = require('./rateLimiter');
const { globalCache } = require('./cacheManager');
const { serviceDiscovery } = require('./serviceDiscovery');
const { loadBalancer } = require('./loadBalancer');
const { getCircuitBreaker, getAllBreakersStatus, circuitBreakerMiddleware } = require('./circuitBreaker');
const { proxyRequest } = require('./reverseProxy');

const router = express.Router();

/**
 * Gateway Middleware: Request ID and Distributed Tracing
 */
function tracingMiddleware(req, res, next) {
  const reqId = req.headers['x-request-id'] || `stegi-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  req.requestId = reqId;
  res.setHeader('X-Request-Id', reqId);
  res.setHeader('X-Gateway-Server', 'STEGI-Architecture-API-Gateway/1.0');
  next();
}

/**
 * Route Mapping Table
 * Maps public API prefixes to registered service names in Service Discovery
 */
const ROUTE_DEFINITIONS = [
  { prefix: '/api/enquiries', service: 'enquiry-service', limiter: limiters.strict, circuit: 'enquiry-service' },
  { prefix: '/api/careers', service: 'core-api', limiter: limiters.strict, circuit: 'core-api' },
  { prefix: '/api/projects', service: 'project-service', limiter: limiters.api, circuit: 'project-service', cacheTtl: 120 },
  { prefix: '/api/settings', service: 'core-api', limiter: limiters.api, circuit: 'core-api', cacheTtl: 300 },
  { prefix: '/api/health', service: 'core-api', limiter: limiters.public, circuit: 'core-api' }
];

// Telemetry Metric Endpoint
router.get('/status', limiters.public.middleware(), (req, res) => {
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    system: {
      uptimeSeconds: Math.round(process.uptime()),
      memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      nodeVersion: process.version
    },
    pillars: {
      rateLimiting: getAllLimitersStatus(),
      caching: globalCache.getMetrics(),
      serviceDiscovery: serviceDiscovery.getSnapshot(),
      loadBalancer: loadBalancer.getMetrics(),
      circuitBreakers: getAllBreakersStatus()
    }
  });
});

// Clear Cache Endpoint
router.post('/cache/clear', (req, res) => {
  const count = globalCache.invalidateAll();
  res.json({ success: true, message: `Cleared ${count} cached items from gateway memory.` });
});

// Reset Circuit Breaker Endpoint
router.post('/circuit-breaker/reset', (req, res) => {
  const breakers = getAllBreakersStatus();
  for (const name of Object.keys(breakers)) {
    getCircuitBreaker(name).reset();
  }
  res.json({ success: true, message: 'All circuit breakers reset to CLOSED state.' });
});

// Interactive Web Dashboard for Visualizing Gateway Infrastructure
router.get('/dashboard', limiters.public.middleware(), (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>STEGI API Gateway &amp; Microservice Infrastructure Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace; background: #0f141c; color: #e1e7ef; }
    .card { background: #182230; border: 1px solid #28374a; }
  </style>
</head>
<body class="p-6">
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#28374a] gap-4">
      <div>
        <div class="flex items-center gap-3">
          <span class="px-2.5 py-1 text-xs font-mono bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded">GATEWAY v1.0</span>
          <span class="text-xs text-emerald-400 flex items-center gap-1.5"><i class="fa-solid fa-circle text-[8px] animate-pulse"></i> ONLINE</span>
        </div>
        <h1 class="text-2xl font-bold mt-1 text-white">STEGI Architecture — Gateway &amp; Service Mesh Dashboard</h1>
        <p class="text-xs text-gray-400">Rate Limiting • Caching • Load Balancing • Reverse Proxy • API Gateway • Server Discovery • Circuit Breaker</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="fetchData()" class="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition flex items-center gap-1.5">
          <i class="fa-solid fa-arrows-rotate"></i> Refresh Telemetry
        </button>
        <button onclick="clearCache()" class="px-3.5 py-2 rounded-lg card hover:bg-gray-700 text-xs font-semibold text-gray-300 transition">
          Clear Cache
        </button>
      </div>
    </div>

    <!-- 7 Pillar Grid Overview -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      
      <!-- 1. Rate Limiter Card -->
      <div class="card p-4 rounded-xl space-y-2">
        <div class="flex items-center justify-between text-xs text-gray-400">
          <span>RATE LIMITING</span>
          <i class="fa-solid fa-gauge-high text-blue-400"></i>
        </div>
        <div class="text-2xl font-bold text-white" id="rateAllowed">--</div>
        <div class="text-xs text-gray-400 flex justify-between">
          <span>Blocked: <strong class="text-rose-400" id="rateBlocked">0</strong></span>
          <span>Active IPs: <strong class="text-gray-300" id="rateIps">0</strong></span>
        </div>
      </div>

      <!-- 2. Caching Card -->
      <div class="card p-4 rounded-xl space-y-2">
        <div class="flex items-center justify-between text-xs text-gray-400">
          <span>RESPONSE CACHING</span>
          <i class="fa-solid fa-bolt text-amber-400"></i>
        </div>
        <div class="text-2xl font-bold text-amber-400" id="cacheHitRatio">--%</div>
        <div class="text-xs text-gray-400 flex justify-between">
          <span>Hits: <strong class="text-emerald-400" id="cacheHits">0</strong></span>
          <span>Misses: <strong class="text-gray-300" id="cacheMisses">0</strong></span>
        </div>
      </div>

      <!-- 3. Server Discovery Card -->
      <div class="card p-4 rounded-xl space-y-2">
        <div class="flex items-center justify-between text-xs text-gray-400">
          <span>SERVICE DISCOVERY</span>
          <i class="fa-solid fa-network-wired text-emerald-400"></i>
        </div>
        <div class="text-2xl font-bold text-emerald-400" id="healthyNodes">-- Nodes</div>
        <div class="text-xs text-gray-400">
          Registered Services: <strong class="text-gray-300" id="registeredServices">3</strong>
        </div>
      </div>

      <!-- 4. Circuit Breakers Card -->
      <div class="card p-4 rounded-xl space-y-2">
        <div class="flex items-center justify-between text-xs text-gray-400">
          <span>CIRCUIT BREAKERS</span>
          <i class="fa-solid fa-shield-halved text-purple-400"></i>
        </div>
        <div class="text-2xl font-bold text-purple-400" id="breakerState">CLOSED</div>
        <div class="text-xs text-gray-400">
          Failure Guard: <span class="text-emerald-400 font-mono font-semibold">100% HEALTHY</span>
        </div>
      </div>

    </div>

    <!-- Active Discovered Nodes & Load Balancing Table -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      <!-- Discovered Nodes -->
      <div class="card p-5 rounded-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-[#28374a] pb-3">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-server text-blue-400"></i>
            <h3 class="font-bold text-sm">Discovered Service Nodes</h3>
          </div>
          <span class="text-xs font-mono text-gray-400">Auto-Probe every 15s</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="text-gray-400 border-b border-[#28374a]">
                <th class="pb-2">SERVICE</th>
                <th class="pb-2">ENDPOINT</th>
                <th class="pb-2">STATUS</th>
                <th class="pb-2">WEIGHT</th>
              </tr>
            </thead>
            <tbody id="nodesTable" class="divide-y divide-[#28374a] font-mono">
              <tr><td colspan="4" class="py-3 text-center text-gray-500">Loading instances...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Circuit Breaker Statuses -->
      <div class="card p-5 rounded-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-[#28374a] pb-3">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-microchip text-purple-400"></i>
            <h3 class="font-bold text-sm">Circuit Breaker Telemetry</h3>
          </div>
          <button onclick="resetBreakers()" class="text-[11px] text-blue-400 hover:underline">Reset All</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="text-gray-400 border-b border-[#28374a]">
                <th class="pb-2">BREAKER</th>
                <th class="pb-2">STATE</th>
                <th class="pb-2">FAILURES</th>
                <th class="pb-2">REJECTIONS</th>
              </tr>
            </thead>
            <tbody id="breakersTable" class="divide-y divide-[#28374a] font-mono">
              <tr><td colspan="4" class="py-3 text-center text-gray-500">Loading circuit states...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>

    <!-- Raw Live JSON View -->
    <div class="card p-5 rounded-2xl space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-mono text-gray-400">LIVE TELEMETRY JSON FEED</span>
        <span class="text-xs text-gray-500" id="lastUpdated">--</span>
      </div>
      <pre id="rawJson" class="text-[11px] font-mono bg-black/50 p-4 rounded-xl overflow-x-auto text-emerald-400 max-h-60">Fetching telemetry...</pre>
    </div>

  </div>

  <script>
    async function fetchData() {
      try {
        const res = await fetch('/api/gateway/status');
        const data = await res.json();
        renderDashboard(data);
      } catch (err) {
        console.error('Failed to fetch gateway metrics', err);
      }
    }

    function renderDashboard(data) {
      document.getElementById('lastUpdated').innerText = 'Last updated: ' + new Date().toLocaleTimeString();
      document.getElementById('rawJson').innerText = JSON.stringify(data, null, 2);

      const p = data.pillars;

      // Rate Limiting
      let allowed = 0, blocked = 0, ips = 0;
      for (const key in p.rateLimiting) {
        allowed += p.rateLimiting[key].totalAllowed || 0;
        blocked += p.rateLimiting[key].totalBlocked || 0;
        ips += p.rateLimiting[key].activeTrackedIps || 0;
      }
      document.getElementById('rateAllowed').innerText = allowed.toLocaleString();
      document.getElementById('rateBlocked').innerText = blocked.toLocaleString();
      document.getElementById('rateIps').innerText = ips;

      // Cache
      document.getElementById('cacheHitRatio').innerText = p.caching.hitRatio;
      document.getElementById('cacheHits').innerText = p.caching.hits;
      document.getElementById('cacheMisses').innerText = p.caching.misses;

      // Discovery
      let healthyCount = 0;
      let serviceNames = Object.keys(p.serviceDiscovery);
      let nodesHtml = '';
      for (const service of serviceNames) {
        p.serviceDiscovery[service].forEach(inst => {
          if (inst.status === 'HEALTHY') healthyCount++;
          const statusBadge = inst.status === 'HEALTHY' 
            ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">HEALTHY</span>'
            : '<span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">UNHEALTHY</span>';
          nodesHtml += \`<tr>
            <td class="py-2.5 font-bold text-white">\${service}</td>
            <td class="py-2.5 text-gray-300">\${inst.url}</td>
            <td class="py-2.5">\${statusBadge}</td>
            <td class="py-2.5 text-gray-400">\${inst.weight}x</td>
          </tr>\`;
        });
      }
      document.getElementById('healthyNodes').innerText = healthyCount + ' Active';
      document.getElementById('registeredServices').innerText = serviceNames.length;
      document.getElementById('nodesTable').innerHTML = nodesHtml || '<tr><td colspan="4" class="py-3 text-center">No nodes registered</td></tr>';

      // Circuit Breakers
      let breakersHtml = '';
      let anyOpen = false;
      for (const name in p.circuitBreakers) {
        const b = p.circuitBreakers[name];
        if (b.state === 'OPEN') anyOpen = true;
        const stateColor = b.state === 'CLOSED' ? 'text-emerald-400' : (b.state === 'HALF-OPEN' ? 'text-amber-400' : 'text-rose-400 font-bold');
        breakersHtml += \`<tr>
          <td class="py-2.5 font-bold text-white">\${name}</td>
          <td class="py-2.5 \${stateColor}">\${b.state}</td>
          <td class="py-2.5 text-gray-300">\${b.failureCount}</td>
          <td class="py-2.5 text-gray-300">\${b.metrics.totalRejections}</td>
        </tr>\`;
      }
      document.getElementById('breakerState').innerText = anyOpen ? 'OPEN (TRIPPED)' : 'ALL CLOSED (OK)';
      document.getElementById('breakerState').className = anyOpen ? 'text-2xl font-bold text-rose-400' : 'text-2xl font-bold text-purple-400';
      document.getElementById('breakersTable').innerHTML = breakersHtml;
    }

    async function clearCache() {
      await fetch('/api/gateway/cache/clear', { method: 'POST' });
      fetchData();
    }

    async function resetBreakers() {
      await fetch('/api/gateway/circuit-breaker/reset', { method: 'POST' });
      fetchData();
    }

    fetchData();
    setInterval(fetchData, 5000);
  </script>
</body>
</html>
  `;
  res.send(html);
});

module.exports = {
  apiGatewayRouter: router,
  tracingMiddleware,
  ROUTE_DEFINITIONS
};
