import type { NextConfig } from "next";

// standalone-сборка нужна только на VPS/Docker-хостингах (ZCode, Oracle VM):
// включается переменной окружения NEXT_OUTPUT=standalone.
// На Netlify/Vercel оставляем обычную сборку — их адаптеры сами всё упакуют.
const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: false,
  serverExternalPackages: [".prisma/client"],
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
