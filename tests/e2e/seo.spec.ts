import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { hero } from "../../src/content/hero";
import { seo } from "../../src/content/seo";

// These checks read the static export (out/), the artifact that ships.
const ORIGIN = "https://ignaciojimenezramirez.com";
const read = (file: string) => readFileSync(join("out", file), "utf8");

function attr(tag: string, name: string): string | undefined {
  return new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];
}
function tags(html: string, kind: "meta" | "link"): string[] {
  return html.match(new RegExp(`<${kind} [^>]*>`, "g")) ?? [];
}
function meta(html: string, key: "property" | "name", value: string) {
  return tags(html, "meta")
    .filter((tag) => attr(tag, key) === value)
    .map((tag) => attr(tag, "content"));
}
function links(html: string, rel: string) {
  return tags(html, "link")
    .filter((tag) => attr(tag, "rel") === rel)
    .map((tag) => attr(tag, "href"));
}
const assetPath = (url: string) => new URL(url, ORIGIN).pathname.slice(1);

const home = read("index.html");

test.describe("home head", () => {
  test("SM-1 has the title and description, no robots meta", () => {
    expect(home.match(/<title>/g)).toHaveLength(1);
    expect(home).toContain(`<title>${seo.title}</title>`);
    expect(meta(home, "name", "description")).toEqual([hero.value]);
    expect(meta(home, "name", "robots")).toEqual([]);
  });

  test("SM-2 has one canonical equal to the bare origin", () => {
    expect(links(home, "canonical")).toEqual([ORIGIN]);
  });

  test("SM-3 has open graph tags, og:url equal to the canonical", () => {
    expect(meta(home, "property", "og:title")).toEqual([seo.title]);
    expect(meta(home, "property", "og:description")).toEqual([hero.value]);
    expect(meta(home, "property", "og:url")).toEqual([ORIGIN]);
    expect(meta(home, "property", "og:type")).toEqual(["website"]);
    expect(meta(home, "property", "og:locale")).toEqual(["es_ES"]);
    expect(meta(home, "property", "og:site_name")).toEqual([seo.siteName]);
    expect(meta(home, "property", "og:image:width")).toEqual(["1200"]);
    expect(meta(home, "property", "og:image:height")).toEqual(["630"]);
    expect(meta(home, "property", "og:image:alt")).toEqual([seo.ogImageAlt]);
    const [image] = meta(home, "property", "og:image");
    expect(image).toMatch(new RegExp(`^${ORIGIN}/`));
    expect(existsSync(join("out", assetPath(image!)))).toBe(true);
  });

  test("SM-3.2 has a large twitter card using the same image", () => {
    expect(meta(home, "name", "twitter:card")).toEqual(["summary_large_image"]);
    expect(meta(home, "name", "twitter:image")).toEqual(
      meta(home, "property", "og:image"),
    );
  });

  test("SM-4 links resolvable icons and no manifest", () => {
    const icons = [...links(home, "icon"), ...links(home, "apple-touch-icon")];
    expect(icons.length).toBeGreaterThanOrEqual(3);
    for (const href of icons) {
      expect(existsSync(join("out", assetPath(href!)))).toBe(true);
    }
    expect(links(home, "apple-touch-icon")).toHaveLength(1);
    expect(links(home, "manifest")).toEqual([]);
    expect(readdirSync("out").filter((f) => /manifest/i.test(f))).toEqual([]);
  });

  test("SM-6 has one Person JSON-LD without contact data", () => {
    const blocks = [
      ...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0]![1]!);
    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      url: ORIGIN,
      description: hero.value,
    });
    expect(data.name).toBeTruthy();
    expect(data.image).toMatch(new RegExp(`^${ORIGIN}/`));
    expect(blocks[0]![1]).not.toMatch(/telephone|email|address/i);
  });
});

const NOINDEX = [
  { file: "aviso-legal.html", path: "/aviso-legal" },
  { file: "politica-privacidad.html", path: "/politica-privacidad" },
  { file: "whatsapp.html", path: null },
  { file: "llamar.html", path: null },
] as const;

for (const { file, path } of NOINDEX) {
  test.describe(`out/${file}`, () => {
    const html = read(file);

    test("SM-7 keeps robots noindex, follow and no JSON-LD", () => {
      expect(meta(html, "name", "robots")).toEqual(["noindex, follow"]);
      expect(html).not.toContain("application/ld+json");
    });

    test("SM-2 canonical and og:url", () => {
      if (path) {
        expect(links(html, "canonical")).toEqual([ORIGIN + path]);
        expect(meta(html, "property", "og:url")).toEqual([ORIGIN + path]);
      } else {
        // Interstitials inherit the root open graph (decision): og:url is the home.
        expect(links(html, "canonical")).toEqual([]);
        expect(meta(html, "property", "og:url")).toEqual([ORIGIN]);
      }
    });

    test("SM-3 keeps the share image on og and twitter tags", () => {
      const [image] = meta(html, "property", "og:image");
      expect(image).toMatch(new RegExp(`^${ORIGIN}/`));
      expect(existsSync(join("out", assetPath(image!)))).toBe(true);
      expect(meta(html, "property", "og:image:alt")).toEqual([seo.ogImageAlt]);
      expect(meta(html, "name", "twitter:image")).toEqual([image]);
    });
  });
}

test.describe("sitemap, robots and headers", () => {
  test("SM-5 sitemap lists only the home", () => {
    const xml = read("sitemap.xml");
    expect(xml.match(/<loc>/g)).toHaveLength(1);
    expect(xml).toContain(`<loc>${ORIGIN}</loc>`);
    for (const path of ["aviso-legal", "politica-privacidad", "whatsapp", "llamar"]) {
      expect(xml).not.toContain(path);
    }
  });

  test("SM-5 robots allows all, links the sitemap, disallows nothing", () => {
    const txt = read("robots.txt");
    expect(txt).toMatch(/Allow: \//);
    expect(txt).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    expect(txt).not.toMatch(/Disallow/i);
  });

  test("R1.8 noindex header only on the pages.dev alias block", () => {
    const blocks = read("_headers").split(/\n(?=\S)/);
    const robots = blocks.filter((b) => /X-Robots-Tag/i.test(b));
    expect(robots).toHaveLength(1);
    expect(robots[0]).toMatch(/^https:\/\/ignacio-freelance\.pages\.dev\/\*/);
    expect(robots[0]).toMatch(/X-Robots-Tag:\s*noindex/);
  });
});
