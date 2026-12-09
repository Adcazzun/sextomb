import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/api/favicon", permanent: false },
    ];
  },
};

export default nextConfig;
