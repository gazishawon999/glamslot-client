/** @type {import('next').NextConfig} */
// Same-origin API proxy (production): when API_PROXY_DESTINATION is set to the
// API origin (e.g. https://<server-service>.onrender.com), browser requests to
// /api/* on this origin are rewritten/proxied there. Unset locally = no proxy.
const apiProxyDestination = process.env.API_PROXY_DESTINATION?.trim().replace(/\/+$/, "");

const nextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (!apiProxyDestination) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyDestination}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.ibb.co",
      },
    ],
  },
};

export default nextConfig;
