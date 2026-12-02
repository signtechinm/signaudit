import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Allow the app to hydrate when the development server is opened from
  // another device on the local network.
  allowedDevOrigins: ["192.168.18.179"],
};

export default nextConfig;
