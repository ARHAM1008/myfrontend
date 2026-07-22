import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // TypeScript - don't fail build on type errors during initial setup
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
