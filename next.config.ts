import type { NextConfig } from "next";

// EXPORT_ESTATICO=1 gera a pasta out/ (site estático) para publicar como demonstração.
const estatico = process.env.EXPORT_ESTATICO === "1";

const nextConfig: NextConfig = {
  ...(estatico
    ? { output: "export", assetPrefix: "./", images: { unoptimized: true } }
    : {}),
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
