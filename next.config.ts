import type { NextConfig } from "next";

// ─────────────────────────────────────
// SECURITY HEADERS
// ─────────────────────────────────────

const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "accelerometer=()",
      "gyroscope=()",
      "magnetometer=()",
    ].join(", "),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "off",
  },
];

// ─────────────────────────────────────
// NEXT.JS CONFIGURATION
// ─────────────────────────────────────

const nextConfig: NextConfig = {

  // Remove unnecessary framework identification.

  poweredByHeader: false,

  // ── Security headers ──

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },

  // ── Experimental features ──

  experimental: {
    agentFeedback: true,
  },

  // ── Rendering and caching ──

  cacheComponents: true,

  partialPrefetching: true,

  // ── Turbopack configuration ──

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;