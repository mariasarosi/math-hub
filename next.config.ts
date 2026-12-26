import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite loads a WebAssembly file from disk, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // The SQL migrations are read at runtime; ship them with the deployed app.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*"] },
  experimental: {
    // Lesson attachments are uploaded through a Server Action.
    serverActions: {
      bodySizeLimit: "10mb",
      // GitHub Codespaces shows the app through its own address, so forms arrive from there.
      allowedOrigins: process.env.CODESPACES ? ["*.app.github.dev", "localhost:3000"] : [],
    },
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
