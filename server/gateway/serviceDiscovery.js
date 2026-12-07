/**
 * ============================================================================
 * STEGI Architecture & Construction — Service Discovery Registry
 * ============================================================================
 * Dynamic in-memory Service Registry with automatic health-checking probes,
 * heartbeats, and instance lifecycle management.
 */

const http = require('http');
const https = require('https');
const EventEmitter = require('events');

class ServiceDiscovery extends EventEmitter {
  constructor(options = {}) {
    super();
    this.heartbeatTimeout = options.heartbeatTimeout || 30000;   // 30 seconds
    this.probeInterval = options.probeInterval || 15000;         // 15 seconds probe cycle
    this.registry = new Map();                                  // serviceName -> Map(instanceId -> instanceData)

    this.startHealthChecker();
  }

  /**
   * Register a new service instance
   */
  register(serviceName, instance) {
    if (!this.registry.has(serviceName)) {
      this.registry.set(serviceName, new Map());
    }

    const instanceId = instance.id || `${instance.host}:${instance.port}`;
    const entry = {
      id: instanceId,
      serviceName,
      host: instance.host || 'localhost',
      port: instance.port || 5000,
      protocol: instance.protocol || 'http',
      healthPath: instance.healthPath || '/api/health',
      weight: instance.weight || 1,
      status: 'HEALTHY',                                       // 'HEALTHY' | 'UNHEALTHY' | 'DRAINING'
      consecutiveFailures: 0,
      lastSeen: Date.now(),
      registeredAt: new Date().toISOString(),
      metadata: instance.metadata || {}
    };

    this.registry.get(serviceName).set(instanceId, entry);
    this.emit('instanceRegistered', entry);
    console.log(`[ServiceDiscovery] Registered ${serviceName} [${instanceId}] at ${entry.protocol}://${entry.host}:${entry.port}`);
    return entry;
  }

  /**
   * Heartbeat to keep instance alive
   */
  heartbeat(serviceName, instanceId) {
    const serviceInstances = this.registry.get(serviceName);
    if (serviceInstances && serviceInstances.has(instanceId)) {
      const instance = serviceInstances.get(instanceId);
      instance.lastSeen = Date.now();
      instance.status = 'HEALTHY';
      instance.consecutiveFailures = 0;
      return true;
    }
    return false;
  }

  /**
   * Deregister an instance
   */
  deregister(serviceName, instanceId) {
    const serviceInstances = this.registry.get(serviceName);
    if (serviceInstances && serviceInstances.has(instanceId)) {
      const removed = serviceInstances.get(instanceId);
      serviceInstances.delete(instanceId);
      this.emit('instanceDeregistered', removed);
      console.log(`[ServiceDiscovery] Deregistered ${serviceName} [${instanceId}]`);
      return true;
    }
    return false;
  }

  /**
   * Get all healthy instances for a service
   */
  getHealthyInstances(serviceName) {
    const instances = this.registry.get(serviceName);
    if (!instances) return [];

    return Array.from(instances.values()).filter(inst => inst.status === 'HEALTHY');
  }

  /**
   * Active health checking loop
   */
  startHealthChecker() {
    this.checkTimer = setInterval(() => {
      this.probeAllInstances();
    }, this.probeInterval);

    if (this.checkTimer.unref) this.checkTimer.unref();
  }

  probeAllInstances() {
    for (const [serviceName, instances] of this.registry.entries()) {
      for (const [instanceId, instance] of instances.entries()) {
        const url = `${instance.protocol}://${instance.host}:${instance.port}${instance.healthPath}`;
        const client = instance.protocol === 'https' ? https : http;

        const req = client.get(url, { timeout: 4000 }, (res) => {
          if (res.statusCode >= 200 && res.statusCode < 400) {
            instance.status = 'HEALTHY';
            instance.consecutiveFailures = 0;
            instance.lastSeen = Date.now();
          } else {
            this.handleProbeFailure(instance, `HTTP status ${res.statusCode}`);
          }
          res.resume(); // consume response to free memory
        });

        req.on('error', (err) => {
          this.handleProbeFailure(instance, err.message);
        });

        req.on('timeout', () => {
          req.destroy();
          this.handleProbeFailure(instance, 'Probe timed out');
        });
      }
    }
  }

  handleProbeFailure(instance, reason) {
    instance.consecutiveFailures++;
    if (instance.consecutiveFailures >= 3) {
      if (instance.status !== 'UNHEALTHY') {
        instance.status = 'UNHEALTHY';
        this.emit('instanceUnhealthy', { instance, reason });
        console.warn(`[ServiceDiscovery] Instance UNHEALTHY: ${instance.serviceName} [${instance.id}] - ${reason}`);
      }
    }
  }

  getSnapshot() {
    const snapshot = {};
    for (const [serviceName, instances] of this.registry.entries()) {
      snapshot[serviceName] = Array.from(instances.values()).map(inst => ({
        id: inst.id,
        url: `${inst.protocol}://${inst.host}:${inst.port}`,
        status: inst.status,
        lastSeen: new Date(inst.lastSeen).toISOString(),
        consecutiveFailures: inst.consecutiveFailures,
        weight: inst.weight
      }));
    }
    return snapshot;
  }
}

// Global Discovery Registry
const serviceDiscovery = new ServiceDiscovery();

// Pre-register default core STEGI microservice endpoints
const defaultPort = process.env.PORT || 5000;

serviceDiscovery.register('core-api', {
  id: `core-api-primary-${defaultPort}`,
  host: 'localhost',
  port: defaultPort,
  protocol: 'http',
  healthPath: '/api/health',
  weight: 10,
  metadata: { role: 'primary', version: '1.0.0' }
});

serviceDiscovery.register('project-service', {
  id: `project-service-${defaultPort}`,
  host: 'localhost',
  port: defaultPort,
  protocol: 'http',
  healthPath: '/api/health',
  weight: 5,
  metadata: { domain: 'architectural-projects' }
});

serviceDiscovery.register('enquiry-service', {
  id: `enquiry-service-${defaultPort}`,
  host: 'localhost',
  port: defaultPort,
  protocol: 'http',
  healthPath: '/api/health',
  weight: 5,
  metadata: { domain: 'client-intake' }
});

module.exports = {
  ServiceDiscovery,
  serviceDiscovery
};
