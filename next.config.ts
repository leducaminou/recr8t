import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // Two package-lock.json files exist (root + recr8t/). Next.js auto-detects the wrong
  // workspace root (D:\Projects\recr8t\), breaking cross-layer Server Action module IDs
  // in FlightClientEntryPlugin. Pin the root explicitly to this project directory.
  outputFileTracingRoot: "D:\\Projects\\recr8t\\recr8t",
  // next-intl pattern: <html>/<body> are in app/layout.tsx; [locale]/layout.tsx provides
  // locale-aware providers. ignoreDuringBuilds avoids false-positive eslint-plugin-react
  // incompatibility with ESLint v10 (getFilename API removed in v9+).
  eslint: {
    ignoreDuringBuilds: true,
  },
  // @react-pdf/renderer is server-only (PDF generation in API route).
  // Exclude from client bundle to avoid webpack canvas/pdfjs issues.
  serverExternalPackages: ["@react-pdf/renderer"],
  webpack: (config) => {
    // Windows 11: npm global prefix is C:\Users\...\AppData\Roaming\npm.
    // enhanced-resolve adds it to module search paths, then webpack's glob
    // traverses C:\Users\Duc Aminou\ where junction points (Application Data,
    // Cookies) trigger EPERM. Fix: override resolve.modules to only include
    // the project's local node_modules — no global npm paths, no upward traversal.
    // Also disable symlinks so junction points are never followed.
    config.resolve = config.resolve ?? {};
    config.resolve.symlinks = false;
    config.resolve.modules = [
      "D:\\Projects\\recr8t\\recr8t\\node_modules",
      "node_modules",
    ];
    config.resolveLoader = config.resolveLoader ?? {};
    config.resolveLoader.symlinks = false;
    config.resolveLoader.modules = [
      "D:\\Projects\\recr8t\\recr8t\\node_modules",
      "node_modules",
    ];
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "diqbowgsuzonooodjrpd.supabase.co",
      },
      {
        protocol: "https",
        hostname: "utfs.io",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
