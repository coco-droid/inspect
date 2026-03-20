import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  // Prevent bundling server-only packages into the client bundle
  serverExternalPackages: ["mongoose"],
};

export default nextConfig;
