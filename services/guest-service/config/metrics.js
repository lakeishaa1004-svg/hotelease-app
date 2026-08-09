const promClient = require('prom-client');

// Registry for all HotelEase Guest Service metrics
const register = new promClient.Registry();

// Default Node.js metrics
promClient.collectDefaultMetrics({
  register,
  prefix: 'hotelease_guest_'
});

// Total HTTP requests
const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

// Active HTTP requests
const activeRequests = new promClient.Gauge({
  name: 'http_requests_active',
  help: 'Number of HTTP requests currently being processed',
  registers: [register]
});

// HTTP response time
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1.0, 2.0, 5.0],
  registers: [register]
});

// Business metrics
const userRegistrationsTotal = new promClient.Counter({
  name: 'user_registrations_total',
  help: 'Total user registrations',
  registers: [register]
});

const userLoginsTotal = new promClient.Counter({
  name: 'user_logins_total',
  help: 'Total login attempts',
  labelNames: ['status'],
  registers: [register]
});

// Middleware for every HTTP request
function metricsMiddleware(req, res, next) {
  activeRequests.inc();
  const startTime = Date.now();

  res.on('finish', () => {
    activeRequests.dec();

    const duration = (Date.now() - startTime) / 1000;
    const route = req.route ? req.route.path : req.path;

    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: res.statusCode
    });

    httpRequestDuration.observe(
      {
        method: req.method,
        route,
        status_code: res.statusCode
      },
      duration
    );
  });

  next();
}

// Business event helpers
const trackRegistration = () => userRegistrationsTotal.inc();

const trackLogin = (success) =>
  userLoginsTotal.inc({
    status: success ? 'success' : 'failure'
  });

// Export Prometheus format
const getMetrics = () => register.metrics();

// Export JSON format for dashboard
const getMetricsJSON = () => register.getMetricsAsJSON();

module.exports = {
  metricsMiddleware,
  trackRegistration,
  trackLogin,
  getMetrics,
  getMetricsJSON
};
