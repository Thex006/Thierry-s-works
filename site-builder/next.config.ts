import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
