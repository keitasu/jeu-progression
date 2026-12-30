import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { existsSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ROOT_DIR = path.resolve(__dirname, "..");
const JEU_MODULE_URL = pathToFileURL(path.join(ROOT_DIR, "jeu.mjs")).href;

async function loadState() {
  // Bust ESM cache on dev edits to jeu.mjs only if needed; JSON/CSV are read fresh every call.
  const mod = await import(JEU_MODULE_URL);
  return mod.buildProgressionState();
}

function progressionApiPlugin(): Plugin {
  return {
    name: "progression-api-plugin",
    configureServer(server) {
      const watchFiles = [
        path.join(ROOT_DIR, "quetes.json"),
        path.join(ROOT_DIR, "xp.json"),
        path.join(ROOT_DIR, "drills.json"),
        path.join(ROOT_DIR, "flashcards.json"),
        "E:/personal-workspace/candidatures/suivi.csv",
      ];
      for (const file of watchFiles) {
        if (existsSync(file)) server.watcher.add(file);
      }

      const broadcast = (changedPath: string) => {
        const normalized = path.resolve(changedPath);
        if (watchFiles.some((f) => path.resolve(f).toLowerCase() === normalized.toLowerCase())) {
          server.ws.send({ type: "custom", event: "progression:update", data: { file: path.basename(changedPath) } });
        }
      };

      server.watcher.on("change", broadcast);
      server.watcher.on("add", broadcast);

      server.middlewares.use("/api/state", async (_req, res) => {
        try {
          const state = await loadState();
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(JSON.stringify(state));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
        }
      });
    },
    async closeBundle() {
      try {
        const state = await loadState();
        const distPath = path.join(__dirname, "dist", "state.json");
        if (existsSync(path.join(__dirname, "dist"))) {
          writeFileSync(distPath, JSON.stringify(state, null, 2), "utf8");
        }
      } catch {
        /* non-fatal during static build */
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), progressionApiPlugin()],
  server: {
    port: 5173,
    strictPort: true,
    host: "127.0.0.1",
  },
});
