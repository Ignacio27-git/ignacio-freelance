import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const CTA = "Escríbeme por WhatsApp";
const DOCK = '[data-testid="whatsapp-dock"]';

const builtHtml = () => readFileSync("out/index.html", "utf8");

async function boxOf(page: Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`No box for ${selector}`);
  return box;
}

const dockLink = (page: Page) => page.locator(`${DOCK} a`);

/** Presses Tab until `isTarget` holds for the active element. */
async function tabUntil(page: Page, isTarget: string, max = 10) {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press("Tab");
    const hit = await page.evaluate(
      (selector) => document.activeElement?.matches(selector) ?? false,
      isTarget,
    );
    if (hit) return;
  }
  throw new Error(`Never focused ${isTarget}`);
}

test.describe("home page", () => {
  test("declares Spanish as the document language", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("HS-7.a shows the name and both CTAs by attribute only", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Ignacio Jiménez" }),
    ).toBeVisible();
    const hero = page.locator('article[data-surface="card"]');
    const whatsapp = hero.getByRole("link", { name: CTA });
    await expect(whatsapp).toHaveAttribute("href", "/whatsapp");
    expect(await whatsapp.getAttribute("rel")).toBe("noopener");
    await expect(hero.getByRole("link", { name: "Llamar ahora" })).toHaveAttribute(
      "href",
      "/llamar",
    );
  });

  test("HS-4.d and LV-1.b ship the built head metadata", () => {
    const html = builtHtml();
    expect(html).toMatch(/<meta name="format-detection" content="telephone=no"/);
    expect(html).toMatch(/<meta name="viewport"[^>]*viewport-fit=cover/);
  });
});

const PROBLEM_TITLE =
  "¿Cuántas horas se te van en tareas que se repiten cada semana?";
const SERVICES_TITLE = "En qué te ayudo";
const SERVICE_TITLES = ["Webs para tu negocio", "Automatizaciones a medida"];
const PROCESS_TITLE = "Cómo trabajo";
const STEP_TITLES = [
  "Hablamos sin compromiso",
  "Te propongo algo a tu medida",
  "Lo hago y te lo entrego",
];
const PROJECTS_TITLE = "Problemas que ya he resuelto";
const PROJECT_INTRO = "Proyectos propios, hechos para resolver problemas reales.";
const PROJECT_NAMES = ["buscahogar", "ignacioymaria"];
const PROJECT_IDS = ["buscahogar", "ignacioymaria"];
const STEPS = 'section[aria-labelledby="process-title"] li';
const PROJECT_ARTICLES = 'section[aria-labelledby="projects-title"] article';
const PROJECT_IMGS = 'section[aria-labelledby="projects-title"] img';
const PROJECT_H3 = 'section[aria-labelledby="projects-title"] h3';
const PROBLEM_ITEMS = 'section[aria-labelledby="problem-title"] li';
const SERVICE_H3 = 'section[aria-labelledby="services-title"] h3';
const SERVICE_EXAMPLES = 'section[aria-labelledby="services-title"] li';

type Rect = { left: number; top: number; bottom: number };

/** Left, top and bottom of every element matching `selector`. */
async function rectsOf(page: Page, selector: string): Promise<Rect[]> {
  return page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
    }),
  );
}

const distinct = (values: number[]) => [...new Set(values.map(Math.round))];

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("problem and services", () => {
  test("HP-6.a ships the outline, six tasks, two services, three steps and two projects", async ({
    page,
  }) => {
    await page.goto("/");

    const outline = await page
      .getByRole("heading")
      .evaluateAll((els) => els.map((el) => [el.tagName, el.textContent]));
    expect(outline).toEqual([
      ["H1", "Ignacio Jiménez"],
      ["H2", PROBLEM_TITLE],
      ["H2", SERVICES_TITLE],
      ["H3", SERVICE_TITLES[0]],
      ["H3", SERVICE_TITLES[1]],
      ["H2", PROCESS_TITLE],
      ...STEP_TITLES.map((t) => ["H3", t]),
      ["H2", PROJECTS_TITLE],
      ...PROJECT_NAMES.map((n) => ["H3", n]),
    ]);
    await expect(page.locator(PROBLEM_ITEMS)).toHaveCount(6);
    await expect(page.locator(SERVICE_EXAMPLES)).toHaveCount(6);
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(hrefs.sort()).toEqual(["/llamar", "/whatsapp", "/whatsapp"]);
  });

  test("HP-5.b the built html contains the new headings", () => {
    const html = builtHtml();
    for (const text of [
      PROBLEM_TITLE,
      SERVICES_TITLE,
      ...SERVICE_TITLES,
      PROCESS_TITLE,
      ...STEP_TITLES,
      PROJECTS_TITLE,
      PROJECT_INTRO,
      ...PROJECT_NAMES,
    ]) {
      expect(html).toContain(text);
    }
  });

  test("PS-3 lists the tasks in one column below 760px and in two from 760px", async ({
    page,
  }) => {
    await page.goto("/");

    for (const width of [390, 759]) {
      await page.setViewportSize({ width, height: 900 });
      const items = await rectsOf(page, PROBLEM_ITEMS);
      expect(items).toHaveLength(6);
      expect(distinct(items.map((r) => r.left))).toHaveLength(1);
      const tops = items.map((r) => r.top);
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
      expect(new Set(tops).size).toBe(6);
      await expectNoHorizontalScroll(page);
    }
    for (const width of [760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const items = await rectsOf(page, PROBLEM_ITEMS);
      expect(items).toHaveLength(6);
      expect(distinct(items.map((r) => r.left))).toHaveLength(2);
      await expectNoHorizontalScroll(page);
    }
  });

  test("SS-4 stacks the services on mobile and sets them side by side from 760px", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 390, height: 900 });
    const headings = await rectsOf(page, SERVICE_H3);
    const examples = await rectsOf(page, SERVICE_EXAMPLES);
    expect(headings).toHaveLength(2);
    expect(examples).toHaveLength(6);
    const [first, second] = headings as [Rect, Rect];
    const firstLastExample = examples[2] as Rect;
    expect(second.top).toBeGreaterThan(firstLastExample.bottom);
    expect(first.left).toBeCloseTo(second.left, 0);
    await expectNoHorizontalScroll(page);

    for (const width of [760, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const pair = await rectsOf(page, SERVICE_H3);
      expect(pair).toHaveLength(2);
      const [a, b] = pair as [Rect, Rect];
      expect(Math.abs(a.top - b.top)).toBeLessThanOrEqual(1);
      expect(b.left).toBeGreaterThan(a.left);
      await expectNoHorizontalScroll(page);
    }
  });
});

test.describe("process and projects", () => {
  test("HP-5.b ships the screenshots in the built site", () => {
    const html = builtHtml();
    expect(html.match(/<img[^>]*\/projects\/[a-z]+\.webp/g) ?? []).toHaveLength(2);
    for (const id of PROJECT_IDS) {
      expect(existsSync(`out/projects/${id}.webp`)).toBe(true);
    }
    expect(html).not.toMatch(/captura pendiente|placeholder/i);
    expect(readFileSync("src/content/projects.ts", "utf8")).not.toMatch(
      /captura pendiente|placeholder/i,
    );
  });

  test("PR-3 stacks the steps on mobile and sets them in a row from 760px", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 390, height: 900 });
    const stacked = await rectsOf(page, STEPS);
    expect(stacked).toHaveLength(3);
    expect(distinct(stacked.map((r) => r.left))).toHaveLength(1);
    const tops = stacked.map((r) => r.top);
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(new Set(tops).size).toBe(3);
    await expectNoHorizontalScroll(page);

    for (const width of [760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const row = await rectsOf(page, STEPS);
      expect(row).toHaveLength(3);
      expect(distinct(row.map((r) => r.top))).toHaveLength(1);
      const lefts = row.map((r) => r.left);
      expect(lefts).toEqual([...lefts].sort((a, b) => a - b));
      expect(new Set(lefts).size).toBe(3);
      await expectNoHorizontalScroll(page);
    }
  });

  test("PJ-3 stacks image over text on mobile and alternates sides from 760px", async ({
    page,
  }) => {
    await page.goto("/");

    for (const width of [390, 759]) {
      await page.setViewportSize({ width, height: 900 });
      const imgs = await rectsOf(page, PROJECT_IMGS);
      const names = await rectsOf(page, PROJECT_H3);
      expect(imgs).toHaveLength(2);
      imgs.forEach((img, i) => {
        expect(img.bottom).toBeLessThanOrEqual(names[i]!.top);
      });
      expect(distinct([...imgs, ...names].map((r) => r.left))).toHaveLength(1);
      await expectNoHorizontalScroll(page);
    }
    for (const width of [760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const imgs = await rectsOf(page, PROJECT_IMGS);
      const names = await rectsOf(page, PROJECT_H3);
      expect(imgs[0]!.left).toBeLessThan(names[0]!.left);
      expect(imgs[1]!.left).toBeGreaterThan(names[1]!.left);
      imgs.forEach((img, i) => {
        expect(img.top).toBeLessThanOrEqual(names[i]!.top);
        expect(img.bottom).toBeGreaterThanOrEqual(names[i]!.top);
      });
      await expectNoHorizontalScroll(page);
    }
  });

  test("PJ-4 loads every screenshot lazily at 4:3 without shifting the layout", async ({
    page,
  }) => {
    await page.goto("/");

    const section = page.locator('section[aria-labelledby="projects-title"]');
    const before = (await section.boundingBox())!.height;
    const imgs = page.locator(PROJECT_IMGS);
    await expect(imgs).toHaveCount(2);
    for (let i = 0; i < 2; i += 1) {
      const img = imgs.nth(i);
      await expect(img).toHaveAttribute("loading", "lazy");
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
        .toBe(1200);
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(900);
      const box = (await img.boundingBox())!;
      expect(Math.abs(box.width / box.height - 4 / 3)).toBeLessThan((4 / 3) * 0.01);
    }
    const after = (await section.boundingBox())!.height;
    expect(Math.abs(after - before)).toBeLessThanOrEqual(1);
    await expect(page.locator(PROJECT_ARTICLES)).toHaveCount(2);
  });
});

test.describe("mobile dock", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024);

  test("MD-2.b stays pinned to the viewport bottom, also after scrolling", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(dockLink(page)).toBeVisible();

    const pinned = async () => {
      const wrapper = await boxOf(page, DOCK);
      const height = await page.evaluate(() => window.innerHeight);
      expect(Math.abs(wrapper.y + wrapper.height - height)).toBeLessThanOrEqual(1);
      return boxOf(page, `${DOCK} a`);
    };

    const before = await pinned();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(dockLink(page)).toBeVisible();
    expect(await pinned()).toEqual(before);
  });

  test("MD-3.b shows a focus ring on the dock link", async ({ page }) => {
    await page.goto("/");
    await tabUntil(page, `${DOCK} a`);

    const link = dockLink(page);
    await expect(link).toBeFocused();
    expect(await link.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    const outline = await link.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        style: style.outlineStyle,
        width: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
    expect((await link.getAttribute("style")) ?? "").not.toContain("outline");
  });

  test("LV-2.b the last focusable before the dock is not covered by it", async ({
    page,
  }) => {
    await page.goto("/");
    await tabUntil(page, 'a[href="/llamar"]');

    const focus = await boxOf(page, 'a[href="/llamar"]');
    const dock = await boxOf(page, `${DOCK} a`);
    expect(focus.y + focus.height <= dock.y || focus.y >= dock.y + dock.height).toBe(
      true,
    );
  });

  test("LV-2.d content ends above the dock at the end of the page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const contentBottom = await page.evaluate((dock) => {
      let bottom = 0;
      for (const el of document.body.querySelectorAll("*")) {
        if (el.closest(dock)) continue;
        const hasText = [...el.childNodes].some(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
        );
        if (hasText) bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
      }
      return bottom;
    }, DOCK);
    const dock = await boxOf(page, `${DOCK} a`);
    expect(contentBottom).toBeLessThanOrEqual(dock.y);
  });
});

test.describe("desktop", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024);

  test("MD-2.c hides the dock and leaves one WhatsApp link", async ({ page }) => {
    await page.goto("/");

    await expect(dockLink(page)).toBeHidden();
    await expect(page.getByRole("link", { name: CTA })).toHaveCount(1);
  });

  test("MD-2.d shows the dock at 1023px and hides it at 1024px", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1023, height: 800 });
    await expect(dockLink(page)).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(dockLink(page)).toBeHidden();
    expect(
      await page.locator(DOCK).evaluate((el) => getComputedStyle(el).display),
    ).toBe("none");
  });

  test("LV-2.c reserves no dock clearance", async ({ page }) => {
    await page.goto("/");

    const padding = await page.evaluate(() => ({
      body: getComputedStyle(document.body).paddingBottom,
      scroll: getComputedStyle(document.documentElement).scrollPaddingBottom,
    }));
    expect(padding.body).toBe("0px");
    expect(["auto", "0px"]).toContain(padding.scroll);
  });

  test("HS-6.a focuses both hero links with a visible ring", async ({ page }) => {
    await page.goto("/");

    for (const href of ["/whatsapp", "/llamar"]) {
      await tabUntil(page, `article a[href="${href}"]`);
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          visible: el.matches(":focus-visible"),
          style: style.outlineStyle,
          width: Number.parseFloat(style.outlineWidth),
        };
      });
      expect(outline.visible).toBe(true);
      expect(outline.style).not.toBe("none");
      expect(outline.width).toBeGreaterThan(0);
    }
  });
});
