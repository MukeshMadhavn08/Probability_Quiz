import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ["172.16.0.2", "localhost"],
};

export default nextConfig;
