import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components keeps up to 3 visited pages alive (hidden). Every page
  // here is a heavy client experience (pinned ScrollTriggers, WebGL), so pages
  // must fully unmount on navigation instead.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
