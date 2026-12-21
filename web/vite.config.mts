import { fileURLToPath, URL } from "node:url";
import { existsSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Runs the Vercel functions in api/*.ts inside the Vite dev server, so `npm run dev` has the
 * booking and contact API too. On Vercel the same files are deployed as serverless functions.
 * Each file exports web-standard handlers: `export async function GET(req: Request): Promise<Response>`.
 */
function devApi(): Plugin {
  return {
    name: "ios-dev-api",
    apply: "serve",
    configureServer(server: ViteDevServer) {
      server.middlewares.use("/api", async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const name = url.pathname.replace(/^\/+|\/+$/g, "");
        const file = fileURLToPath(new URL(`./api/${name}.ts`, import.meta.url));
        if (!/^[a-z-]+$/.test(name) || !existsSync(file)) return next();
        try {
          const mod = await server.ssrLoadModule(file);
          const handler = mod[req.method ?? "GET"];
          if (typeof handler !== "function") {
            res.statusCode = 405;
            return res.end();
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const body = chunks.length && req.method !== "GET" && req.method !== "HEAD" ? Buffer.concat(chunks) : undefined;
          const request = new Request(new URL(`/api/${name}${url.search}`, `http://${req.headers.host ?? "localhost"}`), {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body,
          });
          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          server.ssrFixStacktrace(e as Error);
          console.error(e);
          res.statusCode = 500;
          res.end("API error");
        }
      });
    },
  };
}

/**
 * Link previews need absolute URLs: VITE_SITE_URL once the domain points here, otherwise the
 * Vercel production URL (exposed to builds), otherwise localhost.
 */
function siteUrl(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "");
  const url = (
    env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:5173")
  ).replace(/\/$/, "");
  return {
    name: "ios-site-url",
    transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", url),
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), devApi(), siteUrl(mode)],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        // libraries change less often than the site: cache them separately
        advancedChunks: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: "motion", test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils|lenis)[\\/]/ },
          ],
        },
      },
    },
  },
}));
