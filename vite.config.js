import tailwindcss from "@tailwindcss/vite";
import { pathToFileURL } from "node:url";
export default {
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.local.json*",
        "**/server/**",
      ],
    },
  },
  plugins: [
    tailwindcss(),
    {
      name: "studio",
      async configureServer(server) {
        const api = (
          await import(pathToFileURL(process.cwd() + "/server/app.js").href)
        ).default;
        server.middlewares.use((req, res, next) =>
          req.url.startsWith("/api/") ? api(req, res, next) : next(),
        );
      },
    },
  ],
};
