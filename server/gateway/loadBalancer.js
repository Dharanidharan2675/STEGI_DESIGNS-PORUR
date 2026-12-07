/**
 * ============================================================================
 * STEGI Architecture & Construction — Load Balancer Module
 * ============================================================================
 * Flexible load balancing algorithms: Round-Robin, Least-Connections,
 * Weighted Round-Robin, and IP-Hash for traffic distribution.
 */

const { serviceDiscovery } = require('./serviceDiscovery');

class LoadBalancer {
  constructor(discovery = serviceDiscovery) {
    this.discovery = discovery;
    this.roundRobinPointers = new Map(); // serviceName -> index
    this.activeConnections = new Map();  // instanceId -> count
    this.totalHandled = new Map();      // instanceId -> total requests count
    this.latencies = new Map();         // instanceId -> avg latency in ms
  }

  trackStart(instanceId) {
    const current = this.activeConnections.get(instanceId) || 0;
    this.activeConnections.set(instanceId, current + 1);

    const total = this.totalHandled.get(instanceId) || 0;
    this.totalHandled.set(instanceId, total + 1);

    return Date.now();
  }

  trackEnd(instanceId, startTime) {
    const current = this.activeConnections.get(instanceId) || 1;
    this.activeConnections.set(instanceId, Math.max(0, current - 1));

    if (startTime) {
      const elapsed = Date.now() - startTime;
      const currentAvg = this.latencies.get(instanceId) || elapsed;
      // Exponential moving average for smooth latency tracking
      const newAvg = (currentAvg * 0.8) + (elapsed * 0.2);
      this.latencies.set(instanceId, Math.round(newAvg));
    }
  }

  /**
   * Select an optimal healthy instance for a service
   */
  choose(serviceName, req = null, algorithm = 'round-robin') {
    const instances = this.discovery.getHealthyInstances(serviceName);

    if (!instances || instances.length === 0) {
      return null;
    }

    if (instances.length === 1) {
      return instances[0];
    }

    switch (algorithm.toLowerCase()) {
      case 'least-connections':
        return this.leastConnections(instances);
      case 'ip-hash':
        return this.ipHash(instances, req);
      case 'weighted':
        return this.weightedRoundRobin(serviceName, instances);
      case 'round-robin':
      default:
        return this.roundRobin(serviceName, instances);
    }
  }

  roundRobin(serviceName, instances) {
    let pointer = this.roundRobinPointers.get(serviceName) || 0;
    const selected = instances[pointer % instances.length];
    this.roundRobinPointers.set(serviceName, (pointer + 1) % instances.length);
    return selected;
  }

  leastConnections(instances) {
    let minConns = Infinity;
    let best = instances[0];

    for (const inst of instances) {
      const conns = this.activeConnections.get(inst.id) || 0;
      if (conns < minConns) {
        minConns = conns;
        best = inst;
      }
    }
    return best;
  }

  ipHash(instances, req) {
    const ip = req?.headers?.['x-forwarded-for'] || req?.ip || req?.socket?.remoteAddress || '127.0.0.1';
    let hash = 0;
    for (let i = 0; i < ip.length; i++) {
      hash = (hash << 5) - hash + ip.charCodeAt(i);
      hash |= 0;
    }
    const index = Math.abs(hash) % instances.length;
    return instances[index];
  }

  weightedRoundRobin(serviceName, instances) {
    // Expand instances according to weight
    const weightedPool = [];
    for (const inst of instances) {
      const weight = Math.max(1, inst.weight || 1);
      for (let w = 0; w < weight; w++) {
        weightedPool.push(inst);
      }
    }
    let pointer = this.roundRobinPointers.get(serviceName) || 0;
    const selected = weightedPool[pointer % weightedPool.length];
    this.roundRobinPointers.set(serviceName, (pointer + 1) % weightedPool.length);
    return selected;
  }

  getMetrics() {
    const stats = {};
    for (const [id, count] of this.totalHandled.entries()) {
      stats[id] = {
        activeConnections: this.activeConnections.get(id) || 0,
        totalRequestsHandled: count,
        avgLatencyMs: this.latencies.get(id) || 0
      };
    }
    return stats;
  }
}

// Global Load Balancer
const loadBalancer = new LoadBalancer();

module.exports = {
  LoadBalancer,
  loadBalancer
};
