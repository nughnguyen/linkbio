import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* KHÔNG bật cacheComponents / partialPrefetching: app dùng
     `export const dynamic = "force-dynamic"` ở các trang đọc DB
     (public/dashboard) — cacheComponents cấm route segment config `dynamic`. */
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
