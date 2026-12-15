import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// React's `act` is only exported in development builds. A shell that
// exports NODE_ENV=production (npm also does this when installing, so the
// dev dependencies end up missing) would otherwise fail every component
// test with "React.act is not a function". Vitest reads NODE_ENV when it
// resolves React, so it has to be set before the config is loaded.
Object.assign(process.env, { NODE_ENV: "test" });

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
