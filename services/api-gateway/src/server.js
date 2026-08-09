const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());

// Service URLs
const SERVICES = {
  guest:
    process.env.GUEST_SERVICE_URL ||
    "http://guest-service:3001",

  room:
    process.env.ROOM_SERVICE_URL ||
    "http://room-service:3002",

  booking:
    process.env.BOOKING_SERVICE_URL ||
    "http://booking-service:3003"
};

// Gateway health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "api-gateway",
    hotel: "The Resign",
    port: 8000,
    routes: SERVICES
  });
});

// ============================
// JWT AUTHENTICATION
// ============================

const JWT_SECRET =
  process.env.JWT_SECRET || "your_jwt_secret";

function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Missing or malformed Authorization header",
      hint: "Send: Authorization: Bearer <your_token>"
    });
  }

  const token = header.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;

    req.headers["x-user-id"] = decoded.id;
    req.headers["x-user-email"] = decoded.email;

    if (decoded.role) {
      req.headers["x-user-role"] = decoded.role;
    }

    next();
  } catch (err) {
    return res.status(401).json({
      error: "Invalid or expired token"
    });
  }
}

// ============================
// ROLE-BASED ACCESS CONTROL
// ============================

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: "Not authenticated"
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. This route requires role: ${roles.join(" or ")}.`
      });
    }

    next();
  };
}

// ============================
// PROXY HELPER
// ============================

function proxy(target, routePrefix) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,

    pathRewrite: (path) => {
      if (path === "/") {
        return routePrefix;
      }

      return `${routePrefix}${path}`;
    },

    on: {
      error: (err, req, res) => {
        res.status(503).json({
          error: "Upstream service unavailable",
          target,
          detail: err.message
        });
      }
    }
  });
}

// ============================
// GATEWAY ROUTES
// ============================

// Guest Service — public authentication routes
app.use(
  "/api/auth",
  proxy(SERVICES.guest, "/api/auth")
);

// Room Service — public room routes
app.use(
  "/api/rooms",
  proxy(SERVICES.room, "/api/rooms")
);

// Booking Service — protected booking routes
app.use(
  "/api/bookings",
  requireAuth,
  proxy(SERVICES.booking, "/api/bookings")
);

// ============================
// ADMIN-ONLY ROUTES
// ============================

// Simple RBAC test route
app.get(
  "/api/admin/test",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    res.json({
      message: "Admin access granted",
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role
      }
    });
  }
);

// Admin stats-style route
app.get(
  "/api/admin/stats",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    res.json({
      hotel: "The Resign",
      message: "Admin statistics access granted",
      requested_by: req.user.email,
      role: req.user.role
    });
  }
);

// ============================
// 404 HANDLER
// ============================

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found in gateway",
    requestedPath: req.path,
    availableRoutes: [
      "/api/auth",
      "/api/rooms",
      "/api/bookings",
      "/api/admin/test",
      "/api/admin/stats"
    ]
  });
});

const PORT = process.env.PORT || 8000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[api-gateway] Listening on port ${PORT}`);
  console.log(`/api/auth       -> ${SERVICES.guest}`);
  console.log(`/api/rooms      -> ${SERVICES.room}`);
  console.log(`/api/bookings   -> ${SERVICES.booking}`);
  console.log(`/api/admin/test -> admin only`);
  console.log(`/api/admin/stats -> admin only`);
});