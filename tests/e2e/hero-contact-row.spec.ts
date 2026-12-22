import { expect, test } from "@playwright/test";
import { settleAnimations } from "./support/motion";

// Hero contact row (hero-contact-row HC-1..HC-7): width x root-font matrix.
// Mobile project only: the matrix sets its own viewport sizes.
const WIDTHS = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
] as const;
const ROOT_FONTS = [100, 115, 130] as const;

const GAP_X = 16;
const MIN_CTA_TO_LABEL = 16;
const MIN_CALL_HEIGHT = 44;

test.skip(({ isMobile }) => !isMobile, "the matrix runs in the mobile project");

type Box = { left: number; right: number; top: number; bottom: number };

type Measures = {
  cta: Box;
  label: Box;
  column: Box;
  number: Box;
  link: Box;
  row: Box;
  card: Box;
  cardContent: Box;
  rowOverflow: number;
  cardOverflow: number;
  numberLines: number;
  linkLines: number;
  overflowing: string[];
  order: string[];
  linkHeight: number;
};

for (const { width, height } of WIDTHS) {
  for (const root of ROOT_FONTS) {
    test.describe(`hero contact row ${width}px @ ${root}%`, () => {
      test.use({ viewport: { width, height } });

      test("keeps the phone row on one line each, spaced, tappable and inside the card", async ({
        page,
      }) => {
        await page.goto("/");
        await page.addStyleTag({ content: `html{font-size:${root}%}` });
        await page.evaluate(() => document.fonts.ready);
        await settleAnimations(page);

        const m: Measures = await page.evaluate(() => {
          const box = (r: DOMRect) => ({
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
          });
          const hero = document.querySelector<HTMLElement>(
            'section[aria-labelledby="hero-name"]',
          )!;
          const card = hero.querySelector<HTMLElement>(
            '[data-surface="card"]',
          )!;
          const cta = hero.querySelector<HTMLElement>("[data-dock-handoff]")!;
          const link = hero.querySelector<HTMLElement>('a[href="/llamar"]')!;
          const row = link.parentElement!;
          const column = row.firstElementChild as HTMLElement;
          const label = column.firstElementChild as HTMLElement;
          const number = column.lastElementChild as HTMLElement;

          // Distinct line tops of the text inside an element.
          const lines = (el: HTMLElement) => {
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const tops = new Set<number>();
            for (
              let node = walker.nextNode();
              node;
              node = walker.nextNode()
            ) {
              if (!node.textContent?.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(node);
              for (const r of range.getClientRects()) {
                tops.add(Math.round(r.top));
              }
            }
            // Merge tops within 1px of each other.
            const sorted = [...tops].sort((a, b) => a - b);
            return sorted.filter((t, i) => i === 0 || t - sorted[i - 1]! > 1)
              .length;
          };

          const cs = getComputedStyle(card);
          const cardRect = card.getBoundingClientRect();
          const cardContent = {
            left: cardRect.left + parseFloat(cs.paddingLeft),
            right: cardRect.right - parseFloat(cs.paddingRight),
            top: cardRect.top + parseFloat(cs.paddingTop),
            bottom: cardRect.bottom - parseFloat(cs.paddingBottom),
          };

          const overflowing = [...hero.querySelectorAll<HTMLElement>("span, a")]
            .filter(
              (el) =>
                !el.closest(".sr-only") && el.scrollWidth > el.clientWidth,
            )
            .map((el) => el.textContent?.trim() ?? el.tagName);

          const focusables = [
            ...hero.querySelectorAll<HTMLElement>("a[href]"),
          ].map((el) => el.getAttribute("href") ?? "");

          return {
            cta: box(cta.getBoundingClientRect()),
            label: box(label.getBoundingClientRect()),
            column: box(column.getBoundingClientRect()),
            number: box(number.getBoundingClientRect()),
            link: box(link.getBoundingClientRect()),
            row: box(row.getBoundingClientRect()),
            card: box(cardRect),
            cardContent,
            rowOverflow: row.scrollWidth - row.clientWidth,
            cardOverflow: card.scrollWidth - card.clientWidth,
            numberLines: lines(number),
            linkLines: lines(link),
            overflowing,
            order: focusables,
            linkHeight: link.getBoundingClientRect().height,
          };
        });

        // HC-1.a / HC-2.a: one line each.
        expect(m.numberLines, "number lines").toBe(1);
        expect(m.linkLines, "call link lines").toBe(1);

        // HC-5.a: call link touch target.
        expect(m.linkHeight).toBeGreaterThanOrEqual(MIN_CALL_HEIGHT);

        // HC-4.a: deterministic gap from the WhatsApp CTA to the label.
        const scale = root / 100;
        expect(m.label.top - m.cta.bottom).toBeGreaterThanOrEqual(
          MIN_CTA_TO_LABEL * scale - 0.5,
        );

        // HC-7.a: DOM order is CTA, then the call link (number is plain text).
        expect(m.order.indexOf("/whatsapp")).toBeGreaterThanOrEqual(0);
        expect(m.order.indexOf("/whatsapp")).toBeLessThan(
          m.order.indexOf("/llamar"),
        );
        expect(m.cta.bottom).toBeLessThanOrEqual(m.number.top);
        expect(m.number.top).toBeLessThanOrEqual(m.link.bottom);

        // HC-6.a-c: no overflow, everything inside the card content box.
        expect(m.rowOverflow).toBeLessThanOrEqual(0);
        expect(m.cardOverflow).toBeLessThanOrEqual(0);
        expect(m.link.right).toBeLessThanOrEqual(m.row.right + 0.5);
        expect(m.overflowing, "overflowing spans/anchors").toEqual([]);
        for (const b of [m.label, m.number, m.link]) {
          expect(b.left).toBeGreaterThanOrEqual(m.cardContent.left - 0.5);
          expect(b.right).toBeLessThanOrEqual(m.cardContent.right + 0.5);
          expect(b.bottom).toBeLessThanOrEqual(m.cardContent.bottom + 0.5);
        }

        // HC-3: side by side only when it fits, otherwise wrapped and left-aligned.
        const wrapped = m.link.top >= m.column.bottom - 1;
        const rowWidth = m.row.right - m.row.left;
        const columnWidth = m.column.right - m.column.left;
        const linkWidth = m.link.right - m.link.left;
        if (wrapped) {
          expect(columnWidth + GAP_X * scale + linkWidth).toBeGreaterThan(
            rowWidth,
          );
          expect(Math.abs(m.link.left - m.column.left)).toBeLessThanOrEqual(1);
        } else {
          expect(Math.abs(m.link.right - m.row.right)).toBeLessThanOrEqual(1);
          expect(m.link.left).toBeGreaterThanOrEqual(m.column.right);
        }
      });
    });
  }
}
