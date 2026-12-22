import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { newTabHint } from "../../src/content/a11y";
import {
  DOCK,
  DOCK_CALL,
  DOCK_WHATSAPP,
  FINAL_CTA,
  HERO_CTA,
  ctaFractions,
  dockTopOf,
  expectDockMatchesLayout,
  expectDockSettled,
  expectDockState,
  recordDockStates,
  recordedDockStates,
  scrollButtonToFraction,
  scrollSectionToCenter,
  scrollToEnd,
  scrollToMid,
  scrollToTop,
  settleScroll,
  usableWhatsAppLinks,
} from "./support/dock";

const CTA = "Escríbeme por WhatsApp";

const builtHtml = () => readFileSync("out/index.html", "utf8");

async function boxOf(page: Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`No box for ${selector}`);
  return box;
}

const dockLink = (page: Page) => page.locator(DOCK_WHATSAPP);
const dockCall = (page: Page) => page.locator(DOCK_CALL);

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
const ABOUT_TITLE = "Soy Ignacio";
const ABOUT_PARAGRAPHS = [
  "Llevo cuatro años en IC Grupo construyendo software para empresas: paneles de gestión, herramientas internas y webs que usan cada día personas que no son técnicas.",
  "Ahora pongo esa experiencia al servicio de negocios como el tuyo, con trato directo: me escribes por WhatsApp y hablas siempre conmigo.",
];
const ABOUT_FACTS = [
  "Paneles para gestionar el día a día sin pelearse con hojas de cálculo",
  "Automatizaciones que quitan tareas repetitivas",
  "Webs y recursos interactivos para formación online",
];
const FINAL_TITLE = "Cuéntame tu caso";
const FINAL_TEXT =
  "Escríbeme y te digo cómo lo resolvería. La primera consulta es sin compromiso.";
const FINAL_TRADE = "Webs y automatizaciones";
const CALL_LINK = "o llámame";
const COPYRIGHT = "© Ignacio Jiménez";
const LEGAL_LINKS = ["Aviso legal", "Política de privacidad"];
const ABOUT = 'section[aria-labelledby="about-title"]';
const ABOUT_IMG = `${ABOUT} img`;
const ABOUT_H2 = `${ABOUT} h2`;
const ABOUT_FACT_ITEMS = `${ABOUT} li`;
const FINAL = 'section[aria-labelledby="final-cta-title"]';
const FINAL_CALL = `${FINAL} a[href="/llamar"]`;
const FOOTER = "body > footer";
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
      ["H2", ABOUT_TITLE],
      ["H2", FINAL_TITLE],
    ]);
    await expect(page.locator(PROBLEM_ITEMS)).toHaveCount(6);
    await expect(page.locator(SERVICE_EXAMPLES)).toHaveCount(6);
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    // HP-3.c: the footer adds the two legal links to the five page links.
    expect(hrefs.sort()).toEqual([
      "/aviso-legal",
      "/llamar",
      "/llamar",
      "/llamar",
      "/politica-privacidad",
      "/whatsapp",
      "/whatsapp",
      "/whatsapp",
    ]);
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

  test("HP-5.b the built html contains the about, final CTA and footer copy", () => {
    const html = builtHtml();
    for (const text of [
      ABOUT_TITLE,
      ...ABOUT_PARAGRAPHS,
      ...ABOUT_FACTS,
      FINAL_TITLE,
      FINAL_TEXT,
      FINAL_TRADE,
      CTA,
      CALL_LINK,
      COPYRIGHT,
      ...LEGAL_LINKS,
    ]) {
      expect(html).toContain(text);
    }
    expect(html.match(/<img[^>]*\/about\/ignacio\.webp/g) ?? []).toHaveLength(1);
    expect(html).toMatch(/<img[^>]*alt="Ignacio Jiménez"/);
    expect(html.match(/<footer/g) ?? []).toHaveLength(1);
    expect(existsSync("out/about/ignacio.webp")).toBe(true);
    expect(html).not.toMatch(/captura pendiente|placeholder/i);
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

test.describe("about, final CTA and footer", () => {
  test("AB-4.d loads the portrait lazily at 4:5 without shifting the layout", async ({
    page,
  }) => {
    await page.goto("/");

    const section = page.locator(ABOUT);
    const before = (await section.boundingBox())!.height;
    const img = page.locator(ABOUT_IMG);
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute("loading", "lazy");
    await expect(img).toHaveAttribute("alt", "Ignacio Jiménez");
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
      .toBe(800);
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(1000);
    const box = (await img.boundingBox())!;
    expect(Math.abs(box.width / box.height - 4 / 5)).toBeLessThan((4 / 5) * 0.01);
    const after = (await section.boundingBox())!.height;
    expect(Math.abs(after - before)).toBeLessThanOrEqual(1);
    await expect(page.locator(ABOUT_FACT_ITEMS)).toHaveText(ABOUT_FACTS);
    await expect(page.locator(`${ABOUT} a`)).toHaveCount(0);
  });

  test("AB-5 stacks the portrait over the text below 760px and sets them side by side from 760px", async ({
    page,
  }) => {
    await page.goto("/");

    for (const width of [390, 759]) {
      await page.setViewportSize({ width, height: 900 });
      const [img] = await rectsOf(page, ABOUT_IMG);
      const [title] = await rectsOf(page, ABOUT_H2);
      expect(img!.bottom).toBeLessThanOrEqual(title!.top);
      expect(Math.round(img!.left)).toBe(Math.round(title!.left));
      await expectNoHorizontalScroll(page);
    }
    for (const width of [760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const [img] = await rectsOf(page, ABOUT_IMG);
      const [title] = await rectsOf(page, ABOUT_H2);
      expect(img!.left).toBeLessThan(title!.left);
      expect(img!.top).toBeLessThanOrEqual(title!.top + 1);
      expect(img!.bottom).toBeGreaterThan(title!.top);
      await expectNoHorizontalScroll(page);
    }
  });

  test("FC-3 shows the two actions with their attributes and keeps the card inside the viewport", async ({
    page,
  }) => {
    await page.goto("/");

    const whatsapp = page.locator(FINAL).getByRole("link", { name: CTA });
    await expect(whatsapp).toHaveAttribute("href", "/whatsapp");
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(await whatsapp.getAttribute("rel")).toBe("noopener");
    const call = page.locator(FINAL).getByRole("link", { name: CALL_LINK });
    await expect(call).toHaveText(CALL_LINK);
    await expect(call).toHaveAttribute("href", "/llamar");
    expect(await call.getAttribute("target")).toBeNull();
    await expect(page.locator(FINAL).getByText(FINAL_TRADE)).toHaveCount(1);

    for (const width of [390, 760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const card = await boxOf(page, `${FINAL} [data-surface="card"]`);
      expect(card.x).toBeGreaterThanOrEqual(0);
      expect(card.x + card.width).toBeLessThanOrEqual(width);
      expect((await whatsapp.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expectNoHorizontalScroll(page);
    }
  });

  test("SF-2 renders one footer outside main with the Legal nav and no heading", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("main footer")).toHaveCount(0);
    await expect(page.locator(FOOTER)).toContainText(COPYRIGHT);
    const nav = page.getByRole("navigation", { name: "Legal" });
    await expect(nav.getByRole("link")).toHaveText(LEGAL_LINKS);
    expect(
      await nav
        .getByRole("link")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
    ).toEqual(["/aviso-legal", "/politica-privacidad"]);
    await expect(page.locator(`${FOOTER} :is(h1,h2,h3,h4,h5,h6)`)).toHaveCount(0);
    expect(
      await page.evaluate(() => {
        const main = document.querySelector("main")!;
        const footer = document.querySelector("footer")!;
        return Boolean(
          main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      }),
    ).toBe(true);
    for (const width of [390, 760, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoHorizontalScroll(page);
    }
  });
});

test.describe("mobile dock", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024);

  test("MD-2.b stays pinned to the viewport bottom in every dock-visible scroll state", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToMid(page);
    await expectDockState(page, "visible");
    await expectDockSettled(page);
    await expect(dockLink(page)).toBeVisible();
    await expect(dockCall(page)).toBeVisible();

    const pinned = async () => {
      const wrapper = await boxOf(page, DOCK);
      const height = await page.evaluate(() => window.innerHeight);
      expect(Math.abs(wrapper.y + wrapper.height - height)).toBeLessThanOrEqual(1);
      return [await boxOf(page, DOCK_CALL), await boxOf(page, DOCK_WHATSAPP)];
    };

    const before = await pinned();
    await scrollSectionToCenter(page, "process-title");
    await expectDockState(page, "visible");
    await expectDockSettled(page);
    expect(await pinned()).toEqual(before);
  });

  test("MD-3.b shows the two-tone focus ring on both dock buttons", async ({ page }) => {
    await page.goto("/");
    await scrollToMid(page);
    await expectDockState(page, "visible");
    await page
      .locator(FINAL_CALL)
      .evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));

    for (const link of [dockCall(page), dockLink(page)]) {
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
      expect(await link.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
      const ring = await link.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          style: style.outlineStyle,
          width: Number.parseFloat(style.outlineWidth),
          color: style.outlineColor,
          shadow: style.boxShadow,
          radius: style.borderTopLeftRadius,
          box: el.getBoundingClientRect().width,
        };
      });
      expect(ring.style).not.toBe("none");
      expect(ring.width).toBeGreaterThanOrEqual(2);
      // Outer ring: focus-on-desk (#9dc3f0). Inner ring: ink (#13161b).
      expect(ring.color).toBe("rgb(157, 195, 240)");
      expect(ring.shadow).toContain("rgb(19, 22, 27)");
      // rounded-circle (50%) resolves to half the 56px box.
      expect(Number.parseFloat(ring.radius)).toBeGreaterThanOrEqual(ring.box / 2 - 0.5);
      expect((await link.getAttribute("style")) ?? "").not.toContain("outline");
    }
  });

  test("LV-2.b the last focusable before the dock (final CTA call link) is not covered by it", async ({
    page,
  }) => {
    await page.goto("/");
    await tabUntil(page, FINAL_CALL);
    await settleScroll(page);

    // It is the last /llamar link in main outside the dock: only the dock follows it.
    expect(
      await page.evaluate(
        () =>
          document.activeElement ===
          [...document.querySelectorAll('main a[href="/llamar"]')]
            .filter((a) => !a.closest('[data-testid="whatsapp-dock"]'))
            .at(-1),
      ),
    ).toBe(true);
    const focus = await boxOf(page, FINAL_CALL);
    // The dock may be hidden here, but its clearance is still reserved.
    expect(focus.y + focus.height).toBeLessThanOrEqual(await dockTopOf(page));
  });

  test("SF-4.d/e tabs final WhatsApp, o llámame, then the legal links, skipping the hidden dock", async ({
    page,
  }) => {
    await page.goto("/");

    const order: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      await settleScroll(page);
      order.push(
        await page.evaluate(() => document.activeElement?.getAttribute("href") ?? ""),
      );
    }
    expect(order.slice(2)).toEqual([
      "/whatsapp",
      "/llamar",
      "/aviso-legal",
      "/politica-privacidad",
    ]);
    // DOM order is untouched: the dock still sits after the call link and
    // before the legal links, it is only out of the focus order.
    const positions = await page.evaluate(
      ({ dock, call }) => {
        const before = (a: Element, b: Element) =>
          Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        const callLink = document.querySelector(call)!;
        const dockFirst = document.querySelector(`${dock} a`)!;
        const dockLast = [...document.querySelectorAll(`${dock} a`)].at(-1)!;
        const legal = [...document.querySelectorAll("footer nav a")];
        return [before(callLink, dockFirst), ...legal.map((l) => before(dockLast, l))];
      },
      { dock: DOCK, call: FINAL_CALL },
    );
    expect(positions).toEqual([true, true, true]);
  });

  test("SF-4.e2 tabs call then WhatsApp after o llámame while the dock is visible", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToMid(page);
    await expectDockState(page, "visible");
    await page
      .locator(FINAL_CALL)
      .evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));

    await page.keyboard.press("Tab");
    await expect(dockCall(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dockLink(page)).toBeFocused();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => document.activeElement?.getAttribute("href")),
    ).toBe("/aviso-legal");
  });

  test("MD-2.c keeps three WhatsApp links in the DOM below 1024px and shows one per scroll state", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator('a[href="/whatsapp"]')).toHaveCount(3);
    for (const scroll of [scrollToTop, scrollToMid, scrollToEnd]) {
      await scroll(page);
      await expectDockMatchesLayout(page);
      await expect.poll(() => usableWhatsAppLinks(page)).toBe(1);
    }
  });

  test("SF-4.a keeps the footer and its links above the reserved dock zone and tappable", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToEnd(page);

    const footer = await boxOf(page, FOOTER);
    expect(footer.y + footer.height).toBeLessThanOrEqual(await dockTopOf(page));
    const links = page.locator("footer nav a");
    await expect(links).toHaveCount(2);
    for (let i = 0; i < 2; i += 1) {
      const link = links.nth(i);
      await expect(link).toBeVisible();
      const hit = await link.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return top === el || el.contains(top);
      });
      expect(hit).toBe(true);
    }
  });

  test("LV-2.d content ends above the reserved dock zone at the end of the page", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToEnd(page);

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
    expect(contentBottom).toBeLessThanOrEqual(await dockTopOf(page));
  });
});

test.describe("dock handoff", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024);

  test("HO-1.a hides the dock while the hero button is on screen, out of focus order and a11y tree", async ({
    page,
  }) => {
    await page.goto("/");

    await expectDockState(page, "hidden");
    await expect(dockLink(page)).toBeHidden();
    await expect(dockCall(page)).toBeHidden();
    await expect(page.locator(DOCK)).toHaveAttribute("inert", "");
    await expect(page.getByRole("link", { name: CTA })).toHaveCount(2);
    expect(
      await dockLink(page).evaluate((el) => getComputedStyle(el).visibility),
    ).toBe("hidden");
  });

  test("HO-1.b shows the dock, pinned, when no card button is on screen", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToMid(page);

    await expectDockState(page, "visible");
    await expectDockSettled(page);
    await expect(dockLink(page)).toBeVisible();
    await expect(page.locator(DOCK)).not.toHaveAttribute("inert", /.*/);
    const wrapper = await boxOf(page, DOCK);
    const height = await page.evaluate(() => window.innerHeight);
    expect(Math.abs(wrapper.y + wrapper.height - height)).toBeLessThanOrEqual(1);
  });

  test("HO-1.c hides the dock at the end of the page and leaves exactly one usable WhatsApp button", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToEnd(page);

    await expectDockState(page, "hidden");
    await expect.poll(() => usableWhatsAppLinks(page)).toBe(1);
    expect(
      await page.locator(FINAL_CTA).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= window.innerHeight;
      }),
    ).toBe(true);
  });

  test("HO-1.d shows the dock again once the final button has scrolled out of view", async ({
    page,
  }) => {
    // Short viewport: at the very end of the page the final button is pushed
    // out through the top, below the 50% threshold.
    await page.setViewportSize({ width: 390, height: 230 });
    await page.goto("/");
    await scrollToEnd(page);

    const [, finalFraction] = await ctaFractions(page);
    expect(finalFraction, "precondition: button mostly out of view").toBeLessThan(0.5);
    await expectDockState(page, "visible");
  });

  test("HO-1.e toggles in both directions at the 50% crossing of the final button", async ({
    page,
  }) => {
    await page.goto("/");

    await scrollButtonToFraction(page, FINAL_CTA, 0.3, "bottom");
    await expectDockState(page, "visible");
    await scrollButtonToFraction(page, FINAL_CTA, 0.7, "bottom");
    await expectDockState(page, "hidden");
    await scrollButtonToFraction(page, FINAL_CTA, 0.3, "bottom");
    await expectDockState(page, "visible");
  });

  test("HO-1.e toggles in both directions at the 50% crossing of the hero button", async ({
    page,
  }) => {
    await page.goto("/");

    await scrollButtonToFraction(page, HERO_CTA, 0.7, "top");
    await expectDockState(page, "hidden");
    await scrollButtonToFraction(page, HERO_CTA, 0.3, "top");
    await expectDockState(page, "visible");
    await scrollToTop(page);
    await expectDockState(page, "hidden");
  });

  test("HO-1.g keeps the dock while only a sliver of the button shows, hides it from 50%", async ({
    page,
  }) => {
    await page.goto("/");

    await scrollButtonToFraction(page, FINAL_CTA, 0.2, "bottom");
    await expectDockState(page, "visible");
    await scrollButtonToFraction(page, FINAL_CTA, 0.6, "bottom");
    await expectDockState(page, "hidden");
    await scrollButtonToFraction(page, FINAL_CTA, 0.2, "bottom");
    await expectDockState(page, "visible");
  });

  test("HO-1.h does not count the part of the button under the dock top edge", async ({
    page,
  }) => {
    await page.goto("/");

    // 40% above the edge, 60% in the dock zone: fully inside the viewport,
    // yet not "on screen".
    await scrollButtonToFraction(page, FINAL_CTA, 0.4, "bottom");
    const inside = await page.locator(FINAL_CTA).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    });
    expect(inside, "precondition: button fully in the viewport").toBe(true);
    await expectDockState(page, "visible");
    await scrollButtonToFraction(page, FINAL_CTA, 0.6, "bottom");
    await expectDockState(page, "hidden");
  });

  test("HO-2b.a re-measures the dock height: no stale rootMargin after it changes", async ({
    page,
  }) => {
    await page.goto("/");
    const setPadding = (px: number) =>
      page
        .locator(DOCK)
        .evaluate((el, value) => ((el as HTMLElement).style.paddingBottom = `${value}px`), px);

    // 60% above the edge: hidden. A taller dock moves the edge up, so the
    // button drops below it and the dock must come back.
    await scrollButtonToFraction(page, FINAL_CTA, 0.6, "bottom");
    await expectDockState(page, "hidden");
    await setPadding(72);
    await expectDockState(page, "visible");
    await setPadding(12);
    await expectDockState(page, "hidden");

    // 40% above the edge: visible. A shorter dock moves the edge down.
    await scrollButtonToFraction(page, FINAL_CTA, 0.4, "bottom");
    await expectDockState(page, "visible");
    await setPadding(0);
    await expectDockState(page, "hidden");
  });

  test("HO-3.b ships the dock hidden-pending and not inert in the built HTML", () => {
    const html = builtHtml();
    const dock = /<div[^>]*data-testid="whatsapp-dock"[^>]*>/.exec(html)?.[0] ?? "";
    expect(dock).toContain('data-dock-state="pending"');
    expect(dock).not.toContain("inert");
    expect(html).toContain(
      "<noscript><style>[data-dock-state]{visibility:visible;opacity:1;translate:none}</style></noscript>",
    );
    expect(html.match(/data-dock-handoff/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  // The page sets `scroll-behavior: smooth`, so a fragment load animates from
  // the top and legitimately crosses dock-visible positions on the way. Reduced
  // motion makes that jump instant, which isolates the hydration state.
  test("HO-4.a loading on the final CTA anchor never flashes the visible state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordDockStates(page);
    await page.goto("/#final-cta-title");

    await expectDockState(page, "hidden");
    const states = await recordedDockStates(page);
    expect(states).not.toContain("visible");
    expect(states.at(-1)).toBe("hidden");
  });

  test("HO-4.a loading on a mid-page anchor settles visible and never flips back", async ({
    page,
  }) => {
    // `pending` and `hidden` look the same (both invisible), so only a flip
    // back from `visible` would be a visible flash.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordDockStates(page);
    await page.goto("/#projects-title");

    await expectDockState(page, "visible");
    const states = await recordedDockStates(page);
    expect(states.slice(states.indexOf("visible"))).toEqual(["visible"]);
  });

  test("HO-4.a a reload keeps the scroll position and the matching state", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToMid(page);
    await expectDockState(page, "visible");
    await page.reload();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expectDockMatchesLayout(page);
  });

  test("HO-5.a never lands on the dock while it is hidden", async ({ page }) => {
    await page.goto("/");

    const reached: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      await settleScroll(page);
      reached.push(
        await page.evaluate(
          (dock) => {
            const el = document.activeElement;
            return el?.closest(dock) ? "dock" : (el?.getAttribute("href") ?? "");
          },
          DOCK,
        ),
      );
    }
    expect(reached).not.toContain("dock");
  });

  test("HO-5.b the visible dock buttons are focusable, named per D-130 and 56px", async ({
    page,
  }) => {
    await page.goto("/");
    await scrollToMid(page);
    await expectDockState(page, "visible");

    await expect(dockLink(page)).toHaveAccessibleName(
      new RegExp(`^${CTA}\\s*${newTabHint}$`),
    );
    await expect(dockCall(page)).toHaveAccessibleName("Llamar ahora");
    for (const link of [dockCall(page), dockLink(page)]) {
      await link.focus();
      await expect(link).toBeFocused();
    }
    for (const selector of [DOCK_CALL, DOCK_WHATSAPP]) {
      const box = await boxOf(page, selector);
      expect(box.width).toBe(56);
      expect(box.height).toBe(56);
    }
  });

  test("HO-5b.a Tab from o llámame skips the hidden dock and goes to the legal links", async ({
    page,
  }) => {
    await page.goto("/");
    await tabUntil(page, FINAL_CALL);
    await settleScroll(page);
    await expectDockState(page, "hidden");

    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => document.activeElement?.getAttribute("href")),
    ).toBe("/aviso-legal");
  });

  // Default is reduced motion (playwright.config.ts): HO-6.a measures the real
  // transition, so it opts back in or it would pass against the 0.01ms override.
  test.describe("with motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("HO-6.a animates only opacity, translate and visibility in 350ms ease-out, with no delay", async ({
      page,
    }) => {
      await page.goto("/");
  
      const transition = await page.locator(DOCK).evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          properties: style.transitionProperty.split(",").map((p) => p.trim()),
          durations: style.transitionDuration
            .split(",")
            .map((d) => Number.parseFloat(d) * 1000),
          delays: style.transitionDelay.split(",").map((d) => Number.parseFloat(d)),
          easings: style.transitionTimingFunction.split(",").map((e) => e.trim()),
        };
      });
      expect(transition.properties.sort()).toEqual(["opacity", "translate", "visibility"]);
      for (const duration of transition.durations) expect(duration).toBe(350);
      for (const easing of transition.easings) expect(easing).toBe("ease-out");
      expect(transition.delays.every((delay) => delay === 0)).toBe(true);
    });

    // Measured on a real iPhone (iOS 27.2): the 200ms ease-out-expo handoff
    // reached 0.83 opacity at 60ms and read as a pop.
    test("HO-6.e the handoff is still midway at 100ms", async ({ page }) => {
      await page.goto("/");
      await expectDockState(page, "hidden");
      await scrollToMid(page);
      await expectDockState(page, "visible");

      const opacity = await page.locator(DOCK).evaluate((el) => {
        const fade = el
          .getAnimations()
          .find((a) => (a as CSSTransition).transitionProperty === "opacity");
        if (!fade) return null;
        fade.pause();
        fade.currentTime = 100;
        return Number(getComputedStyle(el).opacity);
      });
      expect(opacity).not.toBeNull();
      expect(opacity!).toBeGreaterThan(0.25);
      expect(opacity!).toBeLessThan(0.75);
    });
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    // D-150: the dock keeps the same 350ms ease-out fade with no movement, so
    // it never pops in or out abruptly.
    test("HO-6.b keeps the 350ms ease-out fade without moving", async ({ page }) => {
      await page.goto("/");

      const style = await page.locator(DOCK).evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          properties: computed.transitionProperty.split(",").map((p) => p.trim()),
          durations: computed.transitionDuration
            .split(",")
            .map((d) => Number.parseFloat(d) * 1000),
          easing: computed.transitionTimingFunction,
          translate: computed.translate,
        };
      });
      expect(style.properties.sort()).toEqual(["opacity", "translate", "visibility"]);
      // One value may apply to every listed property.
      expect(style.durations.length).toBeGreaterThan(0);
      for (const duration of style.durations) expect(duration).toBe(350);
      for (const easing of style.easing.split(",")) expect(easing.trim()).toBe("ease-out");
      expect(style.translate).toBe("none");
    });

    // The fade must be perceptible, not just present: a front-loaded curve
    // (ease-out-expo over 200ms) reached ~0.9 within 100ms and read as a pop.
    test("HO-6.c the reduced-motion fade is still midway at 100ms", async ({ page }) => {
      await page.goto("/");
      await expectDockState(page, "hidden");
      await scrollToMid(page);
      await expectDockState(page, "visible");

      const opacity = await page.locator(DOCK).evaluate((el) => {
        const fade = el
          .getAnimations()
          .find((a) => (a as CSSTransition).transitionProperty === "opacity");
        if (!fade) return null;
        fade.pause();
        fade.currentTime = 100;
        return Number(getComputedStyle(el).opacity);
      });
      expect(opacity).not.toBeNull();
      expect(opacity!).toBeGreaterThan(0.25);
      expect(opacity!).toBeLessThan(0.75);
    });

    // Visibility must not hide the fade: visible from the first frame on show,
    // still visible halfway through the fade-out.
    test("HO-6.d visibility never hides the fade in either direction", async ({ page }) => {
      await page.goto("/");
      await expectDockState(page, "hidden");
      await scrollToMid(page);
      await expectDockState(page, "visible");

      const onShow = await page.locator(DOCK).evaluate((el) => {
        const fade = el
          .getAnimations()
          .find((a) => (a as CSSTransition).transitionProperty === "opacity");
        fade?.pause();
        if (fade) fade.currentTime = 50;
        return getComputedStyle(el).visibility;
      });
      expect(onShow).toBe("visible");

      await page.locator(DOCK).evaluate((el) => el.getAnimations().forEach((a) => a.finish()));
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await expectDockState(page, "hidden");

      const onHide = await page.locator(DOCK).evaluate((el) => {
        const fade = el
          .getAnimations()
          .find((a) => (a as CSSTransition).transitionProperty === "opacity");
        if (!fade) return null;
        fade.pause();
        fade.currentTime = 175;
        return {
          opacity: Number(getComputedStyle(el).opacity),
          visibility: getComputedStyle(el).visibility,
        };
      });
      expect(onHide).not.toBeNull();
      expect(onHide!.opacity).toBeGreaterThan(0);
      expect(onHide!.visibility).toBe("visible");
    });
  });

  test("HO-1 stays consistent with the layout across the whole page", async ({
    page,
  }) => {
    await page.goto("/");

    const total = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    let checked = 0;
    for (let y = 0; y <= total; y += 180) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      if (await expectDockMatchesLayout(page)) checked += 1;
    }
    expect(checked).toBeGreaterThan(5);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("HO-3.a the noscript style shows the dock below 1024px and desktop keeps it hidden", async ({
    page,
    viewport,
  }) => {
    await page.goto("/");

    if ((viewport?.width ?? 0) < 1024) {
      await expect(dockLink(page)).toBeVisible();
      expect(
        await page.locator(DOCK).evaluate((el) => getComputedStyle(el).opacity),
      ).toBe("1");
    } else {
      await expect(dockLink(page)).toBeHidden();
      expect(
        await page.locator(DOCK).evaluate((el) => getComputedStyle(el).display),
      ).toBe("none");
    }
  });
});

test.describe("desktop", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024);

  test("MD-2.c hides the dock and leaves two WhatsApp links: hero and final CTA", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(dockLink(page)).toBeHidden();
    await expect(page.getByRole("link", { name: CTA })).toHaveCount(2);
    await expect(
      page.locator(FINAL).getByRole("link", { name: CTA }),
    ).toBeVisible();
  });

  test("SF-4.c ends the page with the footer, with the dock hidden", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const gap = await page.evaluate(() => {
      const r = document.querySelector("footer")!.getBoundingClientRect();
      return r.bottom + window.scrollY - document.documentElement.scrollHeight;
    });
    expect(Math.abs(gap)).toBeLessThanOrEqual(1);
    await expect(dockLink(page)).toBeHidden();
  });

  test("MD-2.d and HO-1.f apply the handoff at 1023px and hide the dock at 1024px", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1023, height: 800 });
    await scrollToTop(page);
    await expectDockState(page, "hidden");
    await expect(dockLink(page)).toBeHidden();
    await scrollToMid(page);
    await expectDockState(page, "visible");
    await expect(dockLink(page)).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(dockLink(page)).toBeHidden();
    expect(
      await page.locator(DOCK).evaluate((el) => getComputedStyle(el).display),
    ).toBe("none");
  });

  test("HO-8.a never shows the dock at 1024px or wider, whatever the scroll", async ({
    page,
  }) => {
    await page.goto("/");

    for (const scroll of [scrollToTop, scrollToMid, scrollToEnd]) {
      await scroll(page);
      await expect(dockLink(page)).toBeHidden();
      expect(
        await page.locator(DOCK).evaluate((el) => getComputedStyle(el).display),
      ).toBe("none");
    }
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
