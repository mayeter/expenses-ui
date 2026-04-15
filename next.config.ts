import type { NextConfig } from "next";

/** Optional LAN hostnames (comma-separated) for `next dev` over http://<IP>:3000. */
const extraDevOrigins =
  process.env.DEV_LAN_HOSTNAME?.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(extraDevOrigins.length > 0 ? { allowedDevOrigins: extraDevOrigins } : {}),
};

export default nextConfig;
