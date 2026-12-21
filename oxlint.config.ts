import landmines from "@interfere/landmines/configs/recommended.json" with { type: "json" };
import { defineConfig } from "oxlint";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";

const reactDoctor = selectJsPlugins(["react-doctor"]);

const landminesRules = Object.fromEntries(
  Object.keys(landmines.rules).map((rule) => [rule, "error" as const])
);

const relativeImport = {
  group: ["./*", "../*"],
  message: "Use the #/ subpath import, not a relative path.",
};

type Override = NonNullable<OxlintConfig["overrides"]>[number];

const layer = (name: string, forbidden: string[]) =>
  ({
    files: [`src/${name}/**`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            relativeImport,
            {
              group: forbidden,
              message: `src/${name} may not import this: see "Layers" in AGENTS.md.`,
            },
          ],
        },
      ],
    },
  }) satisfies Override;

const frameworks = [
  "react",
  "react/*",
  "react-dom",
  "react-dom/*",
  "@tanstack/*",
  "void",
  "void/*",
  "cloudflare:*",
  "kysely",
  "kysely-d1",
  "better-auth",
  "better-auth/*",
  "@ui-sdk/**",
];

const serverOnly = [
  "void/*",
  "cloudflare:*",
  "kysely",
  "kysely-d1",
  "better-auth",
];

export default defineConfig({
  env: core.env,
  extends: [core, react, tanstack, vitest, reactDoctor, shadcn, antiSlop],
  ignorePatterns: core.ignorePatterns,
  jsPlugins: [
    ...reactDoctor.jsPlugins,
    ...shadcn.jsPlugins,
    ...landmines.jsPlugins,
    "./lint/plugin.ts",
  ],
  options: { typeAware: true, typeCheck: true },
  overrides: [
    {
      files: ["src/**"],
      rules: {
        "no-restricted-imports": ["error", { patterns: [relativeImport] }],
      },
    },
    layer("music", [
      ...frameworks,
      "#/audio/**",
      "#/components/**",
      "#/modules/**",
      "#/server/**",
      "#/routes/**",
    ]),
    layer("audio", [
      ...frameworks,
      "#/components/**",
      "#/modules/**",
      "#/server/**",
      "#/routes/**",
    ]),
    layer("components/ui", [
      ...serverOnly,
      "#/music/**",
      "#/audio/**",
      "#/modules/**",
      "#/server/**",
      "#/routes/**",
    ]),
    layer("modules", [...serverOnly, "#/server/**", "#/routes/**"]),
    layer("server", [
      "#/audio/**",
      "#/components/**",
      "#/modules/**",
      "#/routes/**",
    ]),
    layer("routes", serverOnly),
    { files: ["src/audio/realtime/**"], rules: { "local/no-let": "off" } },
    {
      // WARNING: sorting a route's option keys breaks TanStack's type inference.
      files: ["src/routes/**"],
      rules: { "sort-keys": "off" },
    },
  ],
  rules: {
    ...landminesRules,
    "local/no-let": "error",
    "landmines/no-comments": ["error", { allow: ["WARNING", "SAFETY"] }],
  },
  settings: jsPluginSettings,
});
