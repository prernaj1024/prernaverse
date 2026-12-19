import type { NextConfig } from "next";

const immutable = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/avatar/:clip/:file(.*\\.jfif)",
        headers: [{ key: "Content-Type", value: "image/jpeg" }],
      },
      {
        source: "/stage/:version/:file(.*\\.glb)",
        headers: [
          { key: "Content-Type", value: "model/gltf-binary" },
          { key: "Cache-Control", value: immutable },
        ],
      },
      {
        source: "/stage/:version/:file(.*\\.ktx2)",
        headers: [
          { key: "Content-Type", value: "image/ktx2" },
          { key: "Cache-Control", value: immutable },
        ],
      },
      {
        source: "/basis/:file(.*\\.wasm)",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          { key: "Cache-Control", value: immutable },
        ],
      },
      {
        source: "/voice/:version/:file(.*\\.m4a)",
        headers: [
          { key: "Content-Type", value: "audio/mp4" },
          { key: "Cache-Control", value: immutable },
        ],
      },
      {
        source: "/voice/:version/:file(.*\\.json)",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: immutable },
        ],
      },
    ];
  },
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
