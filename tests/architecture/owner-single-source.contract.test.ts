// @vitest-environment node
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { describe, expect, it } from "vitest";
import { owner } from "@/config/owner";

const srcDir = fileURLToPath(new URL("../../src/", import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const files = walk(srcDir)
  .map((abs) => ({
    path: relative(srcDir, abs).replaceAll("\\", "/"),
    abs,
  }))
  .filter(({ path }) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))
  .map(({ path, abs }) => ({ path, text: readFileSync(abs, "utf8") }));

const values = [
  owner.name,
  owner.nif,
  owner.email,
  ...Object.values(owner.address),
];

describe("OI-1.c owner single source", () => {
  it("scans the application source", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it("keeps every owner identity value in src/config/owner.ts only", () => {
    const offenders = files
      .filter(({ path }) => path !== "config/owner.ts")
      .filter(({ text }) => values.some((value) => text.includes(value)))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it("finds the values inside the owner config itself", () => {
    const own = files.find(({ path }) => path === "config/owner.ts");
    expect(own).toBeDefined();
    for (const value of values) expect(own?.text).toContain(value);
  });
});

// ---- Env-sourced data (SE-5): where names and reads may live ----

type Source = { path: string; text: string };

const SITE_NAME = /\bSITE_[A-Z0-9_]+\b/;
const PROCESS_ENV = /\bprocess\.env\b/;
const CLIENT_DIRECTIVE = /^\s*(["'])use client\1/;
const CONFIG_IMPORT = /from\s+["']@\/config\/(contact|owner|site-env)["']/;

export function findSiteNameOffenders(sources: Source[]): string[] {
  return sources
    .filter(({ path }) => path !== "config/site-env.ts")
    .filter(({ text }) => SITE_NAME.test(text))
    .map(({ path }) => path);
}

export function findProcessEnvOffenders(sources: Source[]): string[] {
  const allowed = ["config/contact.ts", "config/owner.ts"];
  return sources
    .filter(({ path }) => !allowed.includes(path))
    .filter(({ text }) => PROCESS_ENV.test(text))
    .map(({ path }) => path);
}

export function findClientConfigImports(sources: Source[]): string[] {
  return sources
    .filter(({ text }) => CLIENT_DIRECTIVE.test(text))
    .filter(({ text }) => CONFIG_IMPORT.test(text))
    .map(({ path }) => path);
}

export function findLeaks(sources: Source[], secrets: string[]): string[] {
  const distinctive = secrets.filter((value) => value.trim().length >= 4);
  return sources
    .filter(({ text }) => distinctive.some((value) => text.includes(value)))
    .map(({ path }) => path);
}

// `files` already excludes *.test.ts(x), so this is production code only.
const production = files;

describe("SE-5.1 SITE_* names and process.env stay in config", () => {
  it("flags a synthetic offender", () => {
    const fixture = [
      { path: "lib/x.ts", text: "const a = process.env.SITE_PHONE_E164;" },
      { path: "config/site-env.ts", text: "const n = 'SITE_OWNER_NAME';" },
    ];
    expect(findSiteNameOffenders(fixture)).toEqual(["lib/x.ts"]);
    expect(findProcessEnvOffenders(fixture)).toEqual(["lib/x.ts"]);
  });

  it("names SITE_* only in config/site-env.ts", () => {
    expect(findSiteNameOffenders(production)).toEqual([]);
  });

  it("reads process.env only in config/contact.ts and config/owner.ts", () => {
    expect(findProcessEnvOffenders(production)).toEqual([]);
  });
});

describe("SE-5.2 placeholders have one home", () => {
  it("keeps the phone placeholder only in config/contact.ts", () => {
    const offenders = production
      .filter(({ path }) => path !== "config/contact.ts")
      .filter(({ text }) => text.includes("+34600000000"))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });
});

describe("SE-5.4 client modules never import the env-backed config", () => {
  it("flags a synthetic client import", () => {
    const fixture = [
      {
        path: "components/x.tsx",
        text: '"use client";\nimport { owner } from "@/config/owner";',
      },
      {
        path: "components/y.tsx",
        text: 'import { owner } from "@/config/owner";',
      },
    ];
    expect(findClientConfigImports(fixture)).toEqual(["components/x.tsx"]);
  });

  it("holds for the real tree", () => {
    expect(findClientConfigImports(production)).toEqual([]);
  });
});

describe("SE-5.3 leak scan over tracked files", () => {
  it("flags a synthetic leak without echoing the value", () => {
    const fixture = [
      { path: "docs/a.md", text: "NIF 00000000T here" },
      { path: "docs/b.md", text: "clean" },
    ];
    expect(findLeaks(fixture, ["00000000T", "ab"])).toEqual(["docs/a.md"]);
  });

  const root = fileURLToPath(new URL("../../", import.meta.url));
  const envLocal = join(root, ".env.local");
  const present = existsSync(envLocal);

  it.skipIf(!present)(
    present
      ? "tracked files contain no value from .env.local"
      : "skipped: no .env.local on this machine (leak scan runs locally only)",
    () => {
      const env = parseEnv(readFileSync(envLocal, "utf8"));
      const secrets = [
        env.SITE_OWNER_NAME,
        env.SITE_OWNER_NIF,
        env.SITE_OWNER_EMAIL,
        env.SITE_OWNER_STREET,
        env.SITE_PHONE_E164,
        env.SITE_PHONE_E164?.replace(/^\+34/, ""),
        env.SITE_PHONE_DISPLAY,
      ].filter((value): value is string => Boolean(value));
      const tracked = execFileSync("git", ["ls-files"], {
        cwd: root,
        encoding: "utf8",
      })
        .split("\n")
        .filter((path) =>
          /\.(tsx?|mjs|json|md|ya?ml|svg|txt|css|html|example)$|^_headers$|\/_headers$/.test(
            path,
          ),
        )
        .map((path) => ({
          path,
          text: readFileSync(join(root, path), "utf8"),
        }));
      expect(findLeaks(tracked, secrets)).toEqual([]);
    },
  );
});
