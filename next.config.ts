import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent bundling server-only packages into the client bundle
  serverExternalPackages: ["xlsx"],
};

export default nextConfig;
