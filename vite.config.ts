import { spawnSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";

function skillFiles(): Plugin {
  const rebuild = () => {
    const result = spawnSync(process.execPath, ["scripts/build-skills.mjs"], { stdio: "inherit" });
    if (result.status !== 0) throw new Error("Could not load skills");
  };
  return {
    name: "skill-files",
    buildStart() {
      rebuild();
    },
    configureServer(server) {
      rebuild();
      server.watcher.add("skills");
      server.watcher.on("change", (file) => {
        if (file.includes("/skills/") && file.endsWith(".md")) rebuild();
      });
    },
  };
}

function apiChat(): Plugin {
  return {
    name: "api-chat",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/chat")) {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
        req.on("end", () => {
          void (async () => {
            const { GET, POST } = await import("./server/chat.ts");
            const body = Buffer.concat(chunks);
            const request = new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers: req.headers as HeadersInit,
              body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
            });
            const response = req.method === "GET" ? await GET(request) : await POST(request);
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            if (!response.body) {
              res.end();
              return;
            }
            const reader = response.body.getReader();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(Buffer.from(value));
            }
            res.end();
          })().catch((error: unknown) => {
            res.statusCode = 500;
            res.end(error instanceof Error ? error.message : "chat failed");
          });
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    skillFiles(),
    apiChat(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "favicon-32.png",
        "icon-192.png",
        "icon-512.png",
        "icon-maskable-512.png",
        "icon-1024.png",
        "apple-touch-icon.png",
        "figures/*.png",
      ],
      manifest: {
        name: "1994 Ford Ranger 4.0L wiring",
        short_name: "Ranger wiring",
        description: "Offline harness map and verified wiring data for a US 1994 Ranger 4.0L.",
        theme_color: "#0d1117",
        background_color: "#0d1117",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        cacheId: "ranger94-wiring-v3",
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ["**/*.{js,css,html,png,svg,webmanifest,ico}"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^\/api\//,
            handler: "NetworkOnly",
          },
        ],
      },
    }),
  ],
});
