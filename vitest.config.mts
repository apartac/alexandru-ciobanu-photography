import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    globalSetup: ["./vitest.global-setup.ts"],
    testTimeout: 20000,
    // Several test files share one real (in-memory) MongoDB database
    // (see vitest.global-setup.ts) and some touch the same collection
    // (e.g. both src/lib/db/contacts.test.ts and the contact form's
    // actions.test.ts write to "contacts") — running files in parallel
    // let their beforeEach/afterEach cleanup race each other's inserts.
    fileParallelism: false,
  },
});
