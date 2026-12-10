import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/early-access",
        destination: "/waitlist",
        permanent: true,
      },
      {
        source: "/solutions",
        destination: "/#before-after",
        permanent: true,
      },
      {
        source: "/solutions/:path*",
        destination: "/#before-after",
        permanent: true,
      },
      {
        source: "/features",
        destination: "/#before-after",
        permanent: true,
      },
      {
        source: "/pricing",
        destination: "/waitlist",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
