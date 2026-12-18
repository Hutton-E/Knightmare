import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const LAYOUT_FILE = fileURLToPath(new URL("./src/ui/layout.json", import.meta.url));
const MAX_BODY = 256 * 1024;

function isLayout(value: unknown): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return Object.values(value).every((rect) => {
    if (typeof rect !== "object" || rect === null) return false;
    const { hidden, ...sizes } = rect as Record<string, unknown>;
    return (
      (hidden === undefined || typeof hidden === "boolean") &&
      ["x", "y", "w", "h"].every((key) => Number.isFinite(sizes[key]))
    );
  });
}

// Dev server only: lets the layout editor write src/ui/layout.json, which
// the production build bundles as the shipped layout.
function layoutSave(): Plugin {
  return {
    name: "knightmare-layout-save",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__save-layout", (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
          if (body.length > MAX_BODY) req.destroy();
        });
        req.on("end", async () => {
          try {
            const layout: unknown = JSON.parse(body);
            if (!isLayout(layout)) throw new Error("Invalid layout");
            await writeFile(LAYOUT_FILE, `${JSON.stringify(layout, null, 2)}\n`);
            res.statusCode = 204;
          } catch {
            res.statusCode = 400;
          }
          res.end();
        });
      });
    },
  };
}

export default defineConfig({ plugins: [layoutSave()] });
