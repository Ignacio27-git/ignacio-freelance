# Arquitectura

Landing estática de una sola página, servida por Cloudflare Pages, cuyo único objetivo es que el visitante escriba por WhatsApp o llame. Fuente de verdad del plan: `docs/ROADMAP.md`.

> **Estado.** Esqueleto construido (paso 0.2): exportación estática, herramientas y una página provisional con su layout. El paso 0.4 añade `public/_headers` y el procedimiento manual de despliegue (sección «Despliegue»). Aún no hay contenido de producto; cada apartado restante se confirma (o se corrige) en el paso que lo construye.

## Stack

| Pieza | Elección | Decisión |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript estricto | D-03 |
| Estilos | Tailwind v4, configuración en CSS (sin `tailwind.config`) | D-03, D-36 |
| Salida | Exportación estática (`output: 'export'`) a `out/` | D-04 |
| Paquetes | pnpm 11.25.0, versiones exactas, Node 22 | D-03, D-33, D-35 |
| Pruebas | Vitest 5.1.1 (jsdom 30.1.3) + React Testing Library; Playwright (Pixel 7 y Desktop Chrome) | D-03, D-38, D-39 |
| Calidad | ESLint 9 (configuración plana, cero avisos), TypeScript 5.9.3 con `tsc --noEmit` | D-03, D-34, D-37 |
| Alojamiento | Cloudflare Pages, plan gratuito | D-05 |
| Analítica | Cloudflare Web Analytics (sin cookies) | D-07 |

## Exportación estática

- `next build` genera HTML, CSS y JS planos en `out/`; no hay servidor en tiempo de ejecución.
- Quedan fuera: rutas de API, *server actions*, middleware, ISR y cabeceras o redirecciones definidas en `next.config`.
- `next/image` no optimiza en el servidor: se usa `images.unoptimized: true` o imágenes ya optimizadas en el build.
- Fuentes con `next/font` (autoalojadas en el build).
- Las cabeceras HTTP se definen en `public/_headers` (Cloudflare Pages), que `next build` copia a `out/`. `_redirects` no se usa: las redirecciones de dominio (`www` a la raíz, HTTP a HTTPS) son reglas de Cloudflare (Redirect Rules y «Always Use HTTPS»), no del repositorio.

## Alojamiento y DNS

```text
Registrador: Vercel ──(nameservers personalizados)──▶ Zona DNS en Cloudflare
                                                         │
                                                         ├─ ignaciojimenezramirez.com ─▶ Cloudflare Pages (out/)
                                                         ├─ www ─▶ 301 al dominio raíz (Redirect Rule)
                                                         └─ registros conservados de Vercel (correo, TXT)
```

- El dominio sigue registrado en Vercel; solo se cambian los *nameservers* a los que asigne Cloudflare (D-06).
- Cloudflare Pages exige que el dominio raíz sea una zona de Cloudflare.
- Antes de cambiar los *nameservers*, revisar los registros DNS existentes en Vercel para no perder ninguno.
- `www` redirige al dominio raíz con una Single Redirect de Cloudflare (301, conserva ruta y consulta) (D-31, D-50).
- El despliegue lo hace la integración Git de Cloudflare Pages (D-29); cada PR tiene una URL de vista previa `*.pages.dev` pública y con `noindex`.

## Estructura de la página

Una sola página (D-17), en este orden:

| # | Sección | Contenido |
|---|---|---|
| 1 | Hero | Nombre, frase de valor, CTA de WhatsApp (principal) y de llamada (secundario) |
| 2 | Problema | Las tareas repetitivas y la falta de web que frenan a un negocio |
| 3 | Servicios | Webs para negocios y automatizaciones, con ejemplos concretos |
| 4 | Cómo trabajo | Consulta gratuita → propuesta a medida → desarrollo y entrega |
| 5 | Proyectos | buscahogar, ignacioymaria y Worth4Team, contados por el problema resuelto (D-13) |
| 6 | Sobre mí | Experiencia traducida a resultados (D-14) y foto (D-21) |
| 7 | CTA final | Repetición de WhatsApp y llamada con «primera consulta sin compromiso» (D-12) |
| 8 | Pie | Enlaces a Aviso legal y Política de privacidad (D-18) |

En móvil, dos botones redondos flotantes en la esquina inferior derecha (llamada arriba y WhatsApp debajo, solo con icono), por debajo de 1024 px (D-20 enmendada, D-151). Se ocultan mientras cualquier parte de una tarjeta (la del Hero o la de la CTA final) está en pantalla (D-135, D-157). Sin formulario ni calendario (D-11).

### Problema y servicios (paso 2.2)

- `src/app/page.tsx` compone `Hero`, `Problem`, `Services` y `WhatsAppDock`, en ese orden; el botón fijo sigue siendo el último hijo de `<main>`. El esquema de títulos es h1, h2, h2, h3, h3.
- Los textos salen de `src/content/problem.ts` y `services.ts`; cada ejemplo es `{ label, text }` y el componente pinta la etiqueta en `strong`. Cada sección es un `<section>` con `aria-labelledby` (ids `problem-title` y `services-title`, sin anclas públicas). Sin enlaces ni CTA nuevos.
- La lista del problema y los servicios pasan de una a dos columnas en `wide` (760 px). Sin tarjetas: filetes y una regla de 2 px.
- `Icon` tiene cinco nombres (`chat`, `phone`, `globe`, `browser`, `loop`); `browser` y `loop` son decorativos y se usan fuera del `h3` (D-77, D-80).

### Cómo trabajo y proyectos (paso 2.3)

- `src/app/page.tsx` compone `Hero`, `Problem`, `Services`, `Process`, `Projects` y `WhatsAppDock`, en ese orden; el botón fijo sigue siendo el último hijo de `<main>`. El esquema de títulos es h1, h2, h2, h3, h3, h2, h3 ×3, h2, h3 ×2 (12).
- Los textos salen de `src/content/process.ts` (export `howIWork`) y `projects.ts`. Los pasos son una lista `<ol>` con filetes y numeral decorativo (`aria-hidden`); los proyectos son `<article>` con imagen y texto alternados desde 760 px (la imagen va primero en móvil). Ids `process-title` y `projects-title`, sin anclas públicas, sin enlaces.
- Las capturas van en `public/projects/<id>.webp` con `next/image` `unoptimized`, medidas explícitas, `loading="lazy"` y `decoding="async"` (D-82, D-83). La exportación las copia a `out/projects/`. Worth4Team está fuera hasta que se termine (D-85).

### Sobre mí, CTA final y pie (paso 2.4)

- `src/app/page.tsx` compone `Hero`, `Problem`, `Services`, `Process`, `Projects`, `About`, `FinalCta` y `WhatsAppDock`, en ese orden; el botón fijo sigue siendo el último hijo de `<main>`. El esquema de títulos pasa a 14: se añaden dos h2 al final («Soy Ignacio» y «Cuéntame tu caso»).
- `Footer` lo pinta `src/app/layout.tsx` después de `{children}`, fuera de `<main>` y como hijo directo de `<body>`; lo comparten todas las rutas, incluidas `/whatsapp` y `/llamar` cuando existan (D-91). `body` ya reserva el hueco del botón fijo en móvil, así que no hay CSS nuevo. El orden de tabulación acaba en CTA final, «o llámame», botón fijo y enlaces legales.
- Los textos salen de `src/content/about.ts`, `final-cta.ts` y `footer.ts`; las rutas legales, de `src/config/legal.ts` (`legalRoutes`), que usarán también las páginas del paso 3.1 (D-92). El nombre y la etiqueta de WhatsApp del CTA final se reutilizan de `hero.ts`.
- `About`: retrato a la izquierda desde 760 px (columna de 340 px) y apilado por encima en móvil; los tres hechos son una lista `ul` con filetes (D-79), sin tarjeta. «IC Grupo» es texto plano (D-89). Id `about-title`, sin ancla pública.
- `FinalCta`: una sola tarjeta (`data-surface="card"`) con la cabecera monograma + nombre + línea, separador, título, texto, botón de WhatsApp (nueva pestaña, `rel="noopener"`) y el enlace «o llámame» a `/llamar` (misma pestaña). Id `final-cta-title`; no muestra teléfono (D-94).
- El retrato es `public/about/ignacio.webp` (800 × 1000, menos de 150 KB; D-90) con `next/image` `unoptimized`, `loading="lazy"` y sin `priority`. La exportación lo copia a `out/about/`. `src/content/images.test.ts` comprueba las capturas y el retrato.

### Páginas legales (paso 3.1)

- `src/app/aviso-legal/page.tsx` y `src/app/politica-privacidad/page.tsx` son Server Components finos: `metadata` estática (título completo, descripción y `robots: { index: false, follow: true }`) y `<LegalPage doc={...} />`. Los nombres de carpeta coinciden con `legalRoutes` (D-92) y un test lo comprueba.
- `src/components/legal/LegalPage.tsx` pinta `<main>` con el enlace «Volver al inicio», un `h1`, «Última actualización» en `<time>`, y una `section aria-labelledby` con `h2` por sección. No pinta el botón fijo de WhatsApp (D-101). El pie lo sigue pintando el layout (D-91).
- `src/content/legal/` (`types.ts`, `notice.ts`, `privacy.ts`): el texto es un dato tipado con bloques (`p`, `list`, `facts`) y fichas `{ owner }` y `{ link }` (D-96).
- `src/config/owner.ts` es la única fuente de los datos del titular y `src/lib/legal-owner.ts` (`ownerField`) los resuelve; el teléfono sale de `contact.phone.display` (D-97). Mientras `isPlaceholder` sea `true` se muestran como «[Pendiente: …]» (D-100).
- Contratos: `tests/architecture/owner-single-source.contract.test.ts` (los valores del titular solo en `config/owner.ts`) y `launch-readiness.contract.test.ts` (sustituido en el paso 3.3 por guardas siempre activas, D-123). `hygiene.test.ts` cubre también `legal/notice.ts`, `legal/privacy.ts` y `LegalPage.tsx`.
- E2E: `tests/e2e/legal.spec.ts` (200, `lang`, un `h1`, `noindex, follow`, pie, enlace de vuelta, sin botón fijo, sin desplazamiento horizontal a 390 px, enlace desde el pie).

### Hero y botón fijo (paso 2.1)

Tras el paso 4.1 el Hero es una `<section aria-labelledby="hero-name">`, no un `<header>` (D-129).

- `src/app/page.tsx` compone `Hero` y `WhatsAppDock`; los botones flotantes son el último hijo de `<main>` (último en el orden de tabulación) y vive en la página, no en el layout, para que las páginas futuras no lo muestren.
- `Hero` y `WhatsAppDock` son Server Components, sin `"use client"`; los botones flotantes delegan su visibilidad en la isla de cliente `DockHandoff` (D-135, D-136). Los textos salen de `src/content/hero.ts` y los datos de contacto de `src/config/contact.ts` (D-69).
- Los CTA de WhatsApp y de llamada enlazan a `/whatsapp` y `/llamar` (D-08). El de WhatsApp abre en una pestaña nueva con `rel="noopener"` mediante `allowReferrer` (D-66, D-67); el número se muestra como texto plano y `formatDetection.telephone: false` evita que iOS lo convierta en enlace (D-70). La fila del teléfono es `flex-wrap` con el número y el enlace en `whitespace-nowrap` y `mt-4` bajo el botón de WhatsApp; `tests/e2e/hero-contact-row.spec.ts` la mide en 4 anchos por 3 tamaños de texto (D-142).
- **Hueco inferior.** `globals.css` define `--dock-clearance: 140px` (16 + 56 + 12 + 56 + 16, D-153) en la capa base y lo aplica a `body` (`padding-bottom`) y a `html` (`scroll-padding-bottom`) solo por debajo de 1024 px. Primero va el valor en píxeles y, dentro de `@supports (padding: env(safe-area-inset-bottom))`, el mismo valor más `env(safe-area-inset-bottom, 0px)`. Los botones flotantes suman esa zona segura a su propio `padding-bottom` y a su posición derecha (D-151). `viewport` exporta `viewportFit: 'cover'` para que `env()` tenga valor (D-73). El hueco se reserva también mientras el botón fijo está oculto.
- **Botones flotantes (D-151, D-152, D-154).** `WhatsAppDock` pinta dos `FloatingLink` (átomo de 56 px, redondo, solo con icono): llamada (`bg-card text-ink`, hacia `/llamar`) y encima de la pila WhatsApp (`bg-whatsapp text-on-accent`, hacia `/whatsapp`, con `WhatsAppGlyph`), con el orden del DOM igual al visual. El contenedor fijo deja 12 px entre ellos y 16 px más el área segura a la derecha y abajo. Ambos se ocultan y se muestran a la vez.
- **Relevo de los botones flotantes (D-135 a D-138, D-150, D-157).** `WhatsAppDock` compone la isla `src/components/dock/DockHandoff.tsx` y le pasa la tarjeta como `children`; la isla pinta el contenedor fijo con `data-dock-state` (`pending`, `hidden`, `visible`) e `inert` solo en `hidden`. El ayudante `observe-handoff.ts` busca las tarjetas marcadas con `data-dock-handoff` (el `article` de la tarjeta de `Hero` y la tarjeta de `FinalCta`, que siguen siendo Server Components) y crea un `IntersectionObserver` sobre el viewport, sin `rootMargin` y con `threshold: 0`: una tarjeta cuenta como en pantalla si cualquier parte suya es visible. No mide el alto de la pila ni depende del área segura. El HTML estático sale en `pending` (oculto por CSS) y un `<noscript><style>` lo fuerza visible sin JavaScript. La transición es de 350 ms con `ease-out` sobre `opacity`, `translate` y `visibility` (D-150). Sin tarjetas que observar o sin `IntersectionObserver`, los botones se muestran. Con movimiento reducido, una excepción en la capa base (`[data-dock-state]`, con `!important` y mayor especificidad que el recorte global de 0,01 ms) restaura la duración de 350 ms y anula el `translate`: queda el mismo fundido sin desplazamiento (D-150).

### Rutas

| Ruta | Contenido |
|---|---|
| `/` | Landing |
| `/whatsapp` | Página intermedia que redirige a `wa.me/<número>` (D-08); `out/whatsapp.html`, `noindex, follow` (paso 3.2, D-109) |
| `/llamar` | Página intermedia que redirige a `tel:<número>` (D-08); `out/llamar.html`, `noindex, follow`; muestra el número (paso 3.2, D-108, D-109) |
| `/aviso-legal` | Aviso legal (LSSI); `out/aviso-legal.html`, `noindex, follow` (paso 3.1, D-99) |
| `/politica-privacidad` | Política de privacidad (RGPD y LOPDGDD); `out/politica-privacidad.html`, `noindex, follow` (paso 3.1, D-99) |
| `/sitemap.xml` | Generado por `src/app/sitemap.ts`: solo la URL de la home (paso 3.3, D-117) |
| `/robots.txt` | Generado por `src/app/robots.ts`: `Allow: /` y la línea `Sitemap`, sin `Disallow` (paso 3.3, D-117) |

Las rutas públicas van en español porque el sitio es en español; los nombres exactos se confirman en su paso.

## SEO y metadatos (paso 3.3)

- **Fuente única.** `src/config/site.ts` (`site.url`, `site.indexedRoutes`) y `src/content/seo.ts` (título, descripción, `siteName`, `locale`, texto alternativo de la imagen y `jobTitle`). Los metadatos y el JSON-LD leen de ahí y no retipean textos (D-111).
- **`layout.tsx`** fija `metadataBase`, título, descripción, `openGraph` (`type`, `locale`, `siteName`) y `twitter.card` (`summary_large_image`), sin `title.template` y sin canonical. Cada página indexable declara su `alternates.canonical` (D-112); `/whatsapp` y `/llamar` no llevan canonical. Los metadatos se fusionan de forma superficial: las páginas legales que declaran `openGraph` usan `pageOpenGraph` (`src/lib/open-graph.ts`), que añade `og:url` y `og:image` (D-113).
- **Rutas de metadatos.** `src/app/sitemap.ts` y `src/app/robots.ts` (ambas `force-static`, D-117).
- **Archivos estáticos de marca en `src/app/`.** `opengraph-image.png` (1200 × 630) con `opengraph-image.alt.txt`, `icon.svg`, `favicon.ico` y `apple-icon.png`. No hay `manifest` (D-114, D-116).
- **Generador.** `scripts/generate-brand-assets.ts` (`pnpm assets:brand`) lee `assets/brand/og-card.svg` y `src/app/icon.svg` y escribe los PNG e ICO con el Chromium de Playwright (D-115). Se ejecuta a mano en el equipo del desarrollador; la CI y el build solo leen los resultados versionados.
- **Datos estructurados.** `src/lib/json-ld.ts` (`buildPersonJsonLd`, `serializeJsonLd`) y el átomo `src/components/atoms/JsonLd.tsx`; la home pinta un único `<script type="application/ld+json">` fuera de `<main>` (D-118).
- **Cabeceras.** En `public/_headers` el `noindex` vive solo en la regla `https://ignacio-freelance.pages.dev/*`; `/*` ya no lleva `X-Robots-Tag` (D-119). Las páginas legales y las intermedias conservan su `<meta name="robots" content="noindex, follow">` (D-99, D-109).

## Sistema de diseño

Fuente de verdad: `DESIGN.md`. El paso 1.2 lo traslada a código (D-59 a D-65); los tests leen `src/app/globals.css`, así que ningún valor se duplica en TypeScript.

- **Tokens.** Un bloque `@theme` en `src/app/globals.css`: 14 colores semánticos (el 14.º, `whatsapp`, es la excepción de D-152) (la paleta por defecto de Tailwind se anula), escala tipográfica (`text-display`, `text-headline`, `text-title`, `text-title-step`, `text-lead`, `text-body`, `text-action`, `text-label`, con sus pasos `-wide`), radios, sombra `desk`, una sola curva `ease-out-expo` y espaciado (`gutter`, `section`, `container-page`).
- **Puntos de ruptura.** Solo `wide` (`47.5rem`, 760px) y `desktop` (`64rem`, 1024px). El margen lateral y el aire entre secciones cambian a la vez en `wide`.
- **Fuente.** Hanken Grotesk variable con `next/font/google` en `src/app/layout.tsx` (subconjunto `latin`, sin lista de pesos), expuesta como `--font-hanken-grotesk` y enlazada con `--font-sans` en `@theme inline`. Se autoaloja en el build: `out/` no contiene peticiones a Google Fonts (D-60).
- **Capa base.** Cuerpo `bg-desk text-on-desk font-sans text-body`, selección en `focus-on-desk` con texto `ink` y movimiento reducido. El anillo de foco usa `--focus-ring`: `focus-on-desk` por defecto y `accent` dentro de cualquier superficie con `data-surface="card"` (tarjeta, reverso y barra fija de la fase 2) (D-64).
- **Viewport.** `themeColor` `#212833` y `colorScheme` `dark` (D-61), y `viewportFit: 'cover'` para el botón fijo (D-73). No hay modo claro.
- **Átomos** (`src/components/atoms/`, D-62): `Button` (principal y secundario, un solo tamaño, `<a>` o `<button>` según `href`), `FloatingLink` (enlace redondo de 56 px solo con icono, D-151), `WhatsAppGlyph` (glifo de simple-icons, D-154), `Link`, `Heading`, `Text`, `Icon` y `Monogram`. Solo usan clases de tokens; los enlaces con `target="_blank"` añaden `rel="noopener noreferrer"`, o solo `noopener` si el átomo recibe `allowReferrer` (D-66).
- **Movimiento (paso 5.2, D-144 a D-148).** Solo CSS, en `src/app/globals.css`: cuatro `@keyframes` de un fotograma y las clases `.enter-card`, `.enter-note`, `.reveal` y `.turn-card` en `@layer components`, fuera de `@theme`. Las dos vinculadas al scroll viven dentro de `@supports (animation-timeline: view())` (sin respaldo temporal) y las cuatro llevan `animation: none` con `prefers-reduced-motion`. Las secciones son Server Components y solo reciben las clases. `Button` transiciona `background-color` (200 ms) y `scale` (160 ms).
- **Contraste.** `src/app/design-tokens.test.ts` calcula la razón WCAG de 14 parejas leídas de `globals.css` y falla ante cualquier incumplimiento o token inexistente (D-63).

## Medición de contactos

```text
CTA (href="/whatsapp") ─▶ /whatsapp (página estática + baliza de Web Analytics) ─▶ wa.me/<número>
```

- En Cloudflare Pages, Web Analytics se activa en Metrics del proyecto y Cloudflare inyecta la baliza en el HTML servido: no hay código ni token en el repositorio (D-53). Las páginas intermedias no añaden ningún fragmento: dependen de esa baliza (D-28, D-110).
- Web Analytics cuenta páginas vistas, no eventos; cada visita a `/whatsapp` o `/llamar` equivale a un clic (D-08).
- La redirección es del lado del cliente: una redirección de servidor (`_redirects`) no ejecutaría la baliza y no contaría.
- Mecanismo (D-28, D-107): la página estática lleva el estado, un enlace de respaldo con el destino exacto y un `<noscript>` con `meta refresh` a 0 s. Con JavaScript, `ContactRedirect` espera al evento `load` (o empieza al instante si ya ocurrió), 1500 ms más, y llama a `location.replace(destino)`. El destino sale de `buildWhatsAppUrl()` o `buildTelHref()` al compilar.
- El conteo no se puede comprobar en local: se acepta con una comprobación manual en el panel tras el primer despliegue (D-110).
- Estas páginas no se indexan (`noindex`) y se excluyen del `sitemap`.
- El número de teléfono y de WhatsApp vive en un único módulo de configuración (`src/config/contact.ts`). No es secreto: es público en la web. Hoy es el provisional `+34 600 000 000` (`isPlaceholder: true`, D-22).
- Los enlaces se construyen con funciones puras de `src/lib/contact-links.ts` (`buildWhatsAppUrl`, `buildTelHref`, `isE164`; E.164 estricto, sin normalizar, y lanzan error si el número no es válido), que consumen las páginas del paso 3.2. Sin `?text=` (D-27).
- El test `tests/architecture/contact-single-source.contract.test.ts` vigila que ningún número aparezca como literal fuera de la configuración y de los tests, y que los constructores solo se definan en `contact-links.ts`.
- El test `tests/architecture/contact-redirect.contract.test.ts` vigila que no haya `_redirects` ni redirecciones en `next.config`, que `location.replace(` solo aparezca en `schedule-redirect.ts` y que las carpetas de ruta coincidan con `contact.routes`.

## Datos personales

- No hay formulario ni base de datos: la web no recoge datos personales.
- Web Analytics no usa cookies ni identifica al visitante, así que no hace falta banner de cookies (D-07).
- La conversación por WhatsApp o por teléfono ocurre fuera de la web; la Política de privacidad lo explica (paso 3.1, D-96 a D-105). Los datos del titular vienen del entorno de build (siguiente sección) y se muestran como «[Pendiente: …]» mientras no estén configurados (D-23).

## Mapa de carpetas (propuesta)

Diseño atómico ligero y patrón contenedor-presentacional solo donde haya lógica (p. ej., construir los enlaces de contacto). Los textos se separan de los componentes.

| Ruta | Contenido |
|---|---|
| `src/app/` | Rutas (App Router): `page.tsx`, `layout.tsx`, `whatsapp/`, `llamar/`, `aviso-legal/`, `politica-privacidad/`; metadatos del paso 3.3: `sitemap.ts`, `robots.ts`, `opengraph-image.png` (+ `.alt.txt`), `icon.svg`, `favicon.ico`, `apple-icon.png` |
| `src/components/contact/` | `ContactInterstitial.tsx` (cuerpo de las páginas de redirección), `ContactRedirect.tsx` (componente de cliente) y `schedule-redirect.ts` (temporizador puro; paso 3.2) |
| `src/components/legal/` | `LegalPage.tsx`, el renderizador de las páginas legales (paso 3.1) |
| `src/components/atoms/` | Piezas mínimas: botón, enlace, título, texto, icono y monograma (D-62) |
| `src/components/molecules/` | Combinaciones pequeñas: par de CTA. La tarjeta de proyecto y el paso del proceso no existen: van inline en `Projects.tsx` y `Process.tsx` (D-81) |
| `src/components/dock/` | Isla de cliente de los botones flotantes: `DockHandoff.tsx` y el ayudante `observe-handoff.ts`, con sus tests (cambio `launch-readiness`, paso 4.2; D-136) |
| `src/components/sections/` | Una sección de la landing por archivo (Hero, Problem, Services, Process, Projects, About, FinalCta, Footer) y los botones flotantes de contacto. Existen `Hero.tsx`, `Problem.tsx`, `Services.tsx`, `Process.tsx`, `Projects.tsx`, `About.tsx`, `FinalCta.tsx`, `Footer.tsx` y `WhatsAppDock.tsx`, con su `hygiene.test.ts` (pasos 2.1 a 2.4); `Footer.tsx` lo pinta el layout |
| `src/content/` | Textos de la web en español como datos tipados (servicios, proyectos, pasos, experiencia). Existen `hero.ts` (paso 2.1), `problem.ts` y `services.ts` (paso 2.2), `process.ts` y `projects.ts` (paso 2.3), `about.ts`, `final-cta.ts` y `footer.ts` (paso 2.4); `legal/` con `types.ts`, `notice.ts` y `privacy.ts` (paso 3.1); `contact-redirect.ts` (paso 3.2) |
| `src/config/` | Configuración pública: datos de contacto y URL del sitio. Existen `contact.ts` (paso 2.1) `legal.ts` con las rutas legales (paso 2.4) y `owner.ts` con los datos del titular (paso 3.1); `site.ts` (URL del sitio y rutas indexables) y `site-env.ts` (lectura validada del entorno, paso 3.3) |
| `src/lib/` | Funciones puras: contraste WCAG (`contrast.ts`), unión de clases (`cx.ts`), `rel` seguro con la opción `allowReferrer` (`safe-rel.ts`) enlaces `wa.me` y `tel:` (`contact-links.ts`) `legal-owner.ts` (`ownerField`, paso 3.1), `json-ld.ts` y `open-graph.ts` (paso 3.3) |
| `public/` | Imágenes y `_headers` de Cloudflare Pages. `public/projects/` guarda las capturas de los proyectos (`buscahogar.webp`, `ignacioymaria.webp`; 1200 × 900, menos de 150 KB; D-83); `public/about/ignacio.webp` es el retrato (800 × 1000, menos de 150 KB; D-90) |
| `assets/brand/` | Fuentes SVG de la tarjeta para compartir (`og-card.svg`); el monograma es `src/app/icon.svg` (paso 3.3, D-115) |
| `scripts/` | `generate-brand-assets.ts`, generador de PNG e ICO que se ejecuta a mano con `pnpm assets:brand` (paso 3.3) |
| `tests/e2e/` | Pruebas E2E con Playwright. `support/dock.ts` reúne los ayudantes de estado de scroll del botón fijo (`scrollToMid`, `expectDockState`, comprobación contra la geometría); `home.spec.ts` y `viewports.spec.ts` los usan |
| `tests/architecture/` | Tests de contrato de la configuración del repositorio (p. ej., el flujo de CI, D-47, y las cabeceras de Cloudflare, D-48) |
| `.github/workflows/` | Flujos de GitHub Actions: CI (D-44) |
| `docs/design/` | Referencia visual estática (`reference.html`, D-20, D-56); no se publica en la web |
| `PRODUCT.md` | Verdad de producto para la skill `impeccable` (D-57) |
| `DESIGN.md`, `.impeccable/design.json` | Sistema de diseño derivado de la referencia (D-57) |
| `.impeccable/surfaces/` | Contrato de dirección de cada superficie; el de la landing es `src-app-page-tsx.md` (D-57) |

Los tests unitarios viven junto al código (`*.test.ts(x)`).

## Datos del sitio desde el entorno (paso 3.3)

El teléfono y la identidad del titular no están en git (D-120). Se leen en el build desde variables de entorno y acaban en el HTML estático, como exige la LSSI.

- `src/config/site-env.ts`: funciones puras `readPhone(env)` y `readOwner(env)`. Devuelven los datos validados o `null` si todo el grupo está vacío; un grupo incompleto o mal formado lanza siempre; con `SITE_REQUIRE_REAL_DATA` igual a `"1"` un grupo vacío también lanza. Los mensajes nombran variables y D-22 o D-23, nunca valores.
- `src/config/contact.ts` y `src/config/owner.ts` son los únicos que leen `process.env`: `readX(process.env) ?? PLACEHOLDER`, con el marcador D-100 como reserva. `isPlaceholder` se deriva de ese resultado. Los consumidores no cambian.
- Ningún módulo con `"use client"` importa esa configuración: los valores llegan a los componentes de cliente solo como props serializadas desde Server Components. Un contrato lo vigila (D-123).
- Vitest fuerza todas las `SITE_*` a vacío (`test.env`); `playwright.config.ts` carga `.env.local` con `process.loadEnvFile` si existe y no pisa variables ya definidas, para que los e2e coincidan con lo que horneó `next build`.

### Variables por entorno

| Variable | Production | Preview | CI, desarrollo y pruebas |
|---|---|---|---|
| `SITE_PHONE_E164`, `SITE_PHONE_DISPLAY` | Valor real | Valor real | Sin definir |
| `SITE_OWNER_NAME`, `SITE_OWNER_NIF`, `SITE_OWNER_STREET`, `SITE_OWNER_POSTAL_CODE`, `SITE_OWNER_CITY`, `SITE_OWNER_PROVINCE`, `SITE_OWNER_COUNTRY`, `SITE_OWNER_EMAIL` | Valor real | Valor real | Sin definir |
| `SITE_REQUIRE_REAL_DATA` | `1` (modo estricto) | Sin definir | Sin definir |

`SITE_REQUIRE_REAL_DATA` se define solo en Cloudflare Production (D-121): con la bandera, un dato ausente o inválido rompe el build y el despliegue anterior sigue activo. En local, `.env.local` (ignorado por `.env.*`) lleva los valores; `.env.example` solo lleva los nombres. Si los secretos cifrados de Pages no llegan al paso de build, se usan variables en texto plano: los valores son públicos en el HTML.

## Estrategia de pruebas

Strict TDD en cada paso de código (D-01).

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitario | Vitest | Funciones puras de `src/lib/` (contraste, unión de clases, `rel` seguro; más adelante enlaces `wa.me` y `tel:` y codificación del mensaje) y la validez del contenido tipado |
| Tokens y contraste | Vitest (entorno `node`) | `src/app/design-tokens.test.ts` lee `globals.css`: colores, escala tipográfica, radios, sombras, puntos de ruptura, capa base y las 15 parejas de contraste AA (D-63, D-143); `src/app/layout.test.tsx` cubre la fuente y el `viewport` |
| Componente | Vitest + React Testing Library | Cada átomo (variantes, elemento, accesibilidad, `rel` seguro) y su higiene (`hygiene.test.ts`: sin hex, sin `outline-none`, sin peso 600); cada sección muestra su contenido; los CTA apuntan a `/whatsapp` y `/llamar`; enlaces legales del pie; jerarquía de encabezados y nombres accesibles |
| E2E | Playwright | Sobre el build estático servido localmente: la landing carga, los CTA llevan a las páginas intermedias y estas redirigen al destino correcto; botón fijo visible en un viewport móvil; páginas legales accesibles desde el pie |
| Contratos de metadatos y lanzamiento | Vitest (entorno `node`) | `brand-assets.contract.test.ts` (tamaños e iconos, texto alternativo), `cloudflare-deploy.contract.test.ts` (`noindex` solo en el alias), `launch-readiness.contract.test.ts` (modo estricto sobre datos falsos, `.env.example`, CI sin secretos, esta documentación) y `owner-single-source.contract.test.ts` (nombres `SITE_*`, `process.env`, módulos de cliente, fuga de valores reales si existe `.env.local`) |
| SEO en `out/` | Playwright | `tests/e2e/seo.spec.ts` (título, descripción, canonical, `og:*`, `twitter:*`, iconos, `sitemap`, `robots`, JSON-LD) y `tests/e2e/legal-real-data.spec.ts` (sin «[Pendiente:» solo si el build usó datos reales; si no, se omite con motivo) |
| Accesibilidad | Playwright + axe | `tests/e2e/a11y.spec.ts` escanea las 5 rutas en los dos proyectos con `tests/e2e/support/axe.ts` (D-126) |
| Anchos | Playwright (proyecto móvil) | `tests/e2e/viewports.spec.ts`: desbordamiento, botón fijo, foco no oculto y objetivos táctiles (D-128) |
| Movimiento | Vitest (`node`) + Playwright | `src/app/motion.test.ts` analiza `globals.css` (fotogramas, `@supports`, orden de `animation-timeline`, bloque de movimiento reducido, una sola curva) y los tests de cada sección comprueban las clases. `tests/e2e/motion.spec.ts` (`no-preference`) mide el estado asentado, la aparición al scroll, el giro sin desbordamiento y el pulsado; su bloque `reduce` exige `getAnimations()` vacío y estado estático desde la carga (D-146) |
| Visual | MCP de Playwright y skills de diseño | Revisión en móvil y escritorio en los pasos de diseño y contenido |

### Cómo se sirve `out/` en las pruebas E2E

- `pnpm test:e2e` ejecuta `next build` una sola vez y después `playwright test`.
- Playwright arranca `serve` sobre `out/` en el puerto 4180 (`pnpm exec serve out -l 4180 --no-port-switching --no-clipboard`) y reutiliza un servidor ya activo salvo que exista la variable `CI`.
- `serve` limpia las extensiones `.html` de las URL, como Cloudflare Pages; `trailingSlash` queda en `false` (D-40).
- `next start` no sirve para esto: no es válido con `output: 'export'`.
- `playwright.config.ts` fija `reducedMotion: 'reduce'` por defecto: los specs miden la página asentada y los que necesitan movimiento lo piden con `test.use` (D-146).
- Los proyectos son `mobile` (Pixel 7) y `desktop` (Desktop Chrome); los tests unitarios de Vitest no recogen `tests/e2e/` (D-38, D-39).
- `next-env.d.ts` se genera y no se versiona; `pnpm typecheck` ejecuta antes `next typegen` (D-41).

### Cómo se mide con Lighthouse

`pnpm lighthouse` ejecuta `next build`, sirve `out/` en el puerto 4180 y lanza Lighthouse 3 veces sobre `/` con el Chromium de Playwright (móvil, 4G simulada). Los umbrales viven en `scripts/lighthouse-thresholds.ts` (con test) y la orquestación en `scripts/lighthouse.ts`. Los informes van a `lighthouse-reports/` (ignorada). No corre en la CI (D-127).

### Carpetas existentes

`tests/e2e/support/` guarda los ayudantes compartidos de Playwright (axe).


Tras el paso 3.3 existen `assets/brand/` y `scripts/`, además de `src/app/`, `src/components/atoms/`, `src/components/contact/`, `src/components/legal/`, `src/components/sections/`, `src/config/`, `src/content/`, `src/lib/`, `public/`, `tests/e2e/`, `tests/architecture/`, `.github/workflows/`, `docs/design/` y `.impeccable/surfaces/`. El resto del mapa anterior se crea al usarse por primera vez, sin `.gitkeep` (D-42).

## Integración continua

El flujo `.github/workflows/ci.yml` (D-44 a D-47) se ejecuta en `pull_request` hacia `main`, `push` a `main` y `workflow_dispatch`. Tiene dos jobs en `ubuntu-latest` que corren en paralelo:

- `checks`: `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build`, en ese orden.
- `e2e`: instala Chromium con sus dependencias (`playwright install --with-deps chromium`), cachea `~/.cache/ms-playwright` por el hash de `pnpm-lock.yaml` y ejecuta `pnpm test:e2e`. Si falla, sube `test-results/` como artefacto 7 días.

Node sale de `.nvmrc` y pnpm de `packageManager`; la instalación usa `--frozen-lockfile`. El despliegue no forma parte del flujo: lo hace la integración Git de Cloudflare Pages (D-29), así que no hay `wrangler` ni secretos de Cloudflare en GitHub.

**Paso manual (no automatizado).** En GitHub, Settings > Branches (o Rulesets), crear una regla para `main` que exija PR, exija los checks `checks` y `e2e`, y exija la rama actualizada antes de fusionar. Se activa en el paso 0.4 (D-53); ver «Despliegue».

## Despliegue

Cloudflare Pages construye y publica el repositorio con su integración Git (D-29). No hay despliegue desde GitHub Actions.

| Ajuste | Valor |
|---|---|
| Proyecto | `ignacio-freelance` |
| Rama de producción | `main` |
| Comando de build | `pnpm build` |
| Directorio de salida | `out` |
| Node | Se lee de `.nvmrc` (22) |
| pnpm | Se resuelve desde `packageManager` (11.25.0); `PNPM_VERSION` solo como alternativa si el log no lo respeta (D-51) |
| Variables de entorno | Diez `SITE_*` en Production y Preview y `SITE_REQUIRE_REAL_DATA=1` solo en Production (ver «Datos del sitio desde el entorno») |
| Vistas previas | Todas las ramas que no son de producción |

### Cabeceras

`public/_headers` se copia a `out/_headers` en cada build (D-48, D-49):

- `/*`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'` y `Permissions-Policy` con cámara, micrófono, geolocalización, pagos y USB desactivados.
- `/_next/static/*`: `Cache-Control: public, max-age=31536000, immutable` (los archivos llevan hash en el nombre).
- Sin HSTS y sin CSP completa: la CSP se limita a `frame-ancestors` para no interferir con la baliza de Web Analytics.
- `https://ignacio-freelance.pages.dev/*`: solo `X-Robots-Tag: noindex`, para que el alias de producción de `pages.dev` no se indexe (las vistas previas ya lo reciben de Pages). Las reglas de `_headers` se suman, por eso `/*` no puede llevar `noindex`. El dominio raíz no devuelve esa cabecera (paso 3.3, D-119).
- El test `tests/architecture/cloudflare-deploy.contract.test.ts` valida estos valores, las exclusiones, los límites de Cloudflare (100 reglas, 2000 caracteres por línea) y que no haya secretos ni despliegue en la CI.

### Puesta en marcha (manual)

Lo ejecuta el usuario en los paneles, paso a paso; el agente solo guía y anota cada confirmación. El PR con `public/_headers` debe estar en `main` antes de verificar producción; la vista previa de la rama permite comprobar las cabeceras antes.

1. **Exportar el DNS de Vercel.** Domains > dominio > DNS Records: copiar todos los registros (MX, TXT/SPF, DKIM, DMARC, CNAME y otros) salvo los A/ALIAS del sitio antiguo. Contrastar con `Resolve-DnsName ignaciojimenezramirez.com -Type MX -Server 1.1.1.1`, `-Type TXT` y `Resolve-DnsName _dmarc.ignaciojimenezramirez.com -Type TXT -Server 1.1.1.1`.
2. **Zona de Cloudflare.** Añadir el sitio con el plan Free; revisar los registros importados, añadir los que falten del paso 1 y borrar los A/ALIAS de Vercel del raíz y de `www`. Los registros de correo en «solo DNS» (nube gris). Comparar con la exportación **antes** de cambiar los *nameservers* y anotar los dos asignados.
3. **Proyecto de Pages.** Workers & Pages > Create: el flujo propone Workers por defecto; Pages está tras el enlace «Looking to deploy Pages?». Elegir Connect to Git; nombre `ignacio-freelance`, rama de producción `main`, preset None, build `pnpm build`, salida `out`, con las variables de «Datos del sitio desde el entorno» (Production con la bandera estricta, Preview sin ella). En el log del primer build comprobar Node 22.x y pnpm 11.25.0; si pnpm difiere, añadir `PNPM_VERSION=11.25.0` y reintentar (anotarlo). Verificar con `curl.exe -sI https://ignacio-freelance.pages.dev/` (200 y todas las cabeceras de `/*`, incluido `x-robots-tag: noindex`) y con `curl.exe -sI` sobre un archivo de `/_next/static/` (`Cache-Control` con `immutable`). Debe pasar antes del cambio de DNS.
4. **Preparar Vercel.** Desactivar DNSSEC del dominio si estuviera activo (en este caso ya estaba desactivado), quitar el dominio del proyecto antiguo y archivar el proyecto (no borrarlo).
5. **Cambiar los *nameservers*** en Vercel a los de Cloudflare. Verificar con `Resolve-DnsName ignaciojimenezramirez.com -Type NS -Server 1.1.1.1`; la zona debe quedar Active y MX/TXT deben resolver como en el paso 1. La propagación puede tardar hasta 48 h.
6. **Dominios personalizados y redirecciones.** En Pages > Custom domains añadir el raíz y `www` (con proxy). En Rules > Redirect Rules crear una Single Redirect «www to root»: nombre de host igual a `www.ignaciojimenezramirez.com`, URL dinámica `concat("https://ignaciojimenezramirez.com", http.request.uri.path)`, 301, conservando la cadena de consulta. En SSL/TLS: Full (strict); en Edge Certificates: Always Use HTTPS activado. Verificar:
   - `curl.exe -sI https://ignaciojimenezramirez.com/` devuelve 200 con las cabeceras y sin `strict-transport-security`.
   - `curl.exe -sI "https://www.ignaciojimenezramirez.com/x?a=1"` devuelve 301 a `https://ignaciojimenezramirez.com/x?a=1`.
   - `curl.exe -sI http://ignaciojimenezramirez.com/` devuelve 301 a HTTPS.
   - `curl.exe -sI http://www.ignaciojimenezramirez.com` acaba en HTTPS sobre el raíz.
7. **Analítica y DNSSEC.** En el proyecto de Pages, Metrics > Enable y volver a desplegar; comprobar que el HTML servido contiene `cloudflareinsights` (en el repositorio no hay nada). Después activar DNSSEC en Cloudflare, pegar el registro DS en Vercel y verificar con `Resolve-DnsName ignaciojimenezramirez.com -Type DS -Server 1.1.1.1`; si Vercel no admite el DS, anotarlo como pendiente.
8. **GitHub.** En Settings > Rules, regla para `main`: exigir PR, los checks `checks` y `e2e` y la rama actualizada. Verificar que un PR muestra la vista previa de Pages (con `noindex`) y que un PR de prueba con un check fallido no se puede fusionar. Comprobar que los *secrets* del repositorio no contienen ningún dato de Cloudflare.

### Marcha atrás

- Repositorio: revertir los commits del paso.
- Dominio: restaurar en Vercel los *nameservers* originales (los registros de Vercel no se tocan), dejar DNSSEC desactivado, desarchivar el proyecto antiguo y volver a añadir el dominio. La propagación puede tardar hasta 48 h.
- El proyecto antiguo de Vercel solo se borra cuando el paso 0.4 esté verificado.

## Secretos

- No hay secretos reales: el teléfono y los datos del titular son públicos en el HTML, pero no se versionan; viven en las variables de Cloudflare y en `.env.local` (D-120).
- La integración Git de Cloudflare Pages y Web Analytics no necesitan ningún token en el repositorio ni en los *secrets* de GitHub; un test de contrato lo vigila (D-48).
- Si aparecen (p. ej., un token de Cloudflare), viven solo en el proveedor correspondiente o en `.env.local`, nunca en el repositorio. `.env.example` solo lleva nombres (las once variables `SITE_*`).
- La CI no recibe esas variables ni la bandera estricta (D-47).

## Abierto

Nada pendiente de decisión en este documento.

Ver también `docs/DECISIONS.md`.
