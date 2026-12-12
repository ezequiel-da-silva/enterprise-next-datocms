import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(root, "./src"),
      /* Unit tests import server modules that guard with `import "server-only"`. */
      "server-only": path.resolve(root, "./src/test/server-only-stub.ts"),
    },
  },
});
