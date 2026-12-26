import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite loads a WebAssembly file from disk, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // The SQL migrations are read at runtime; ship them with the deployed app.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*"] },
  experimental: {
    // Lesson attachments are uploaded through a Server Action.
    serverActions: { bodySizeLimit: "10mb" },
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
