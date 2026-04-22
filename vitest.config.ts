import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

const baseInclude = [
  "tests/**/*.test.ts",
  "tests/**/*.test.tsx",
  "evals/tests/**/*.test.ts",
];

const baseExclude = [
  "**/node_modules/**",
  "dist/**",
  "**/cypress/**",
  "**/.{idea,git,cache,output,temp}/**",
  "**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build,eslint,prettier}.config.*",
];

// These suites shell out to real build/pack/CLI flows and are flaky under
// full-suite file-level parallelism, so run them in a dedicated serialized
// project while keeping the rest of the suite parallel.
const serializedHeavyFiles = [
  "tests/e2e/cli-e2e.test.ts",
  "tests/tree/skill-artifacts.test.ts",
];

export default defineConfig({
  plugins: [
    {
      name: "raw-md",
      transform(_code: string, id: string) {
        if (id.endsWith(".md")) {
          const content = readFileSync(id, "utf-8");
          return { code: `export default ${JSON.stringify(content)};` };
        }
      },
    },
  ],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "default",
          include: baseInclude,
          exclude: [...baseExclude, ...serializedHeavyFiles],
          sequence: {
            groupOrder: 0,
          },
        },
      },
      {
        extends: true,
        test: {
          name: "serialized-heavy",
          include: serializedHeavyFiles,
          exclude: baseExclude,
          fileParallelism: false,
          sequence: {
            groupOrder: 1,
          },
        },
      },
    ],
  },
});
