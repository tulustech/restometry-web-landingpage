import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.restometry.com" }],
        destination: "https://restometry.com/:path*",
        statusCode: 301,
      },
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
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
