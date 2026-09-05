import type { NextConfig } from "next";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  // Lets the dev server be reached from other devices on the LAN (e.g. a
  // phone at 192.168.1.x testing the mobile nav) — without this, Next.js
  // blocks cross-origin requests for its own JS chunks, so the page renders
  // (SSR HTML + CSS) but never hydrates, leaving every button inert.
  allowedDevOrigins: ["192.168.1.*"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: cloudName ? `/${cloudName}/image/upload/**` : "/**",
      },
    ],
    qualities: [75, 90],
  },
  experimental: {
    serverActions: {
      // Server Actions default to a 1MB body — too small for the admin
      // panel's image uploads (gallery photos, article covers), each
      // allowed up to 10MB by src/lib/uploads.ts, and a gallery save can
      // batch several at once.
      bodySizeLimit: "50mb",
    },
  },
  async headers() {
    // A conservative, low-risk header set — none of these touch CSP, so
    // they can't break Cloudinary images, Google Fonts, or next/image.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
