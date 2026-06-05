import { defineConfig } from "vitest/config";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  test: {
    env: process.env as Record<string, string>,
    testTimeout: 30000,
    reporters: ["default", "html"],
    outputFile: "mcp-server-tests-report/index.html",
  },
});
