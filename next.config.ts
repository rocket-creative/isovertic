import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // Put the title, description and canonical in <head> for every visitor. Without this, pages that read the
  // URL (contact) stream them into <body> after the content, where crawlers that do not run JavaScript,
  // including most AI search crawlers, first meet the logo's SVG <title> instead.
  htmlLimitedBots: /.*/,
  // Standard protections every page sends. No Content Security Policy yet: the pages use inline JSON-LD and
  // Next's inline bootstrap scripts, so a policy needs nonces first.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Staging and www hosts redirect to the canonical apex so every URL Google sees matches its canonical tag.
      { source: "/:path*", has: [{ type: "host", value: "isovertic.vercel.app" }], destination: "https://isovertic.com/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www.isovertic.com" }], destination: "https://isovertic.com/:path*", permanent: true },
      // Old article, glossary and industry paths are evaluated in middleware: a relevant live replacement
      // gets a single permanent redirect; withdrawn content without a replacement returns 410 directly.
      { source: "/how-it-works", destination: "/about", statusCode: 301 },
      { source: "/six-steps", destination: "/about", statusCode: 301 },
    ];
  },
};

export default nextConfig;
