import type { NextConfig } from "next";

/** Telefondan `http://<LAN-IP>:3000` ile deneme; hostname(ler) virgülle. */
const extraDevOrigins =
  process.env.DEV_LAN_HOSTNAME?.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(extraDevOrigins.length > 0 ? { allowedDevOrigins: extraDevOrigins } : {}),
};

export default nextConfig;
