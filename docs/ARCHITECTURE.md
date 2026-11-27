# Arquitectura

Landing estática de una sola página, servida por Cloudflare Pages, cuyo único objetivo es que el visitante escriba por WhatsApp o llame. Fuente de verdad del plan: `docs/ROADMAP.md`.

> **Estado.** Esqueleto construido (paso 0.2): exportación estática, herramientas y una página provisional con su layout. Aún no hay contenido de producto; cada apartado restante se confirma (o se corrige) en el paso que lo construye.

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
- Lo que necesite configuración del servidor (cabeceras, redirecciones) se hace con los archivos `_headers` y `_redirects` de Cloudflare Pages en `public/`.

## Alojamiento y DNS

```text
Registrador: Vercel ──(nameservers personalizados)──▶ Zona DNS en Cloudflare
                                                         │
                                                         ├─ ignaciojimenezramirez.com ─▶ Cloudflare Pages (out/)
                                                         ├─ www ─▶ redirección al dominio raíz
                                                         └─ registros de correo (futuro)
```

- El dominio sigue registrado en Vercel; solo se cambian los *nameservers* a los que asigne Cloudflare (D-06).
- Cloudflare Pages exige que el dominio raíz sea una zona de Cloudflare.
- Antes de cambiar los *nameservers*, revisar los registros DNS existentes en Vercel para no perder ninguno.
- `www` redirige al dominio raíz (D-31); se configura en el paso 0.4.
- Cada PR puede tener una URL de vista previa `*.pages.dev`. El canal de despliegue está abierto (D-29).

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

En móvil, un botón fijo de WhatsApp en la parte inferior, siempre visible. Sin formulario ni calendario (D-11).

### Rutas

| Ruta | Contenido |
|---|---|
| `/` | Landing |
| `/whatsapp` | Página intermedia que redirige a `wa.me/<número>` (D-08) |
| `/llamar` | Página intermedia que redirige a `tel:<número>` (D-08) |
| `/aviso-legal` | Aviso legal (LSSI) |
| `/politica-privacidad` | Política de privacidad |

Las rutas públicas van en español porque el sitio es en español; los nombres exactos se confirman en su paso.

## Medición de contactos

```text
CTA (href="/whatsapp") ─▶ /whatsapp (página estática + baliza de Web Analytics) ─▶ wa.me/<número>
```

- Web Analytics cuenta páginas vistas, no eventos; cada visita a `/whatsapp` o `/llamar` equivale a un clic (D-08).
- La redirección es del lado del cliente: una redirección de servidor (`_redirects`) no ejecutaría la baliza y no contaría.
- Riesgo: la baliza debe enviarse antes de salir de la página. El mecanismo exacto, el retardo y el enlace de respaldo sin JavaScript se deciden en el paso 3.2 (D-28).
- Estas páginas no se indexan (`noindex`) y se excluyen del `sitemap`.
- El número de teléfono y de WhatsApp vive en un único módulo de configuración (`src/config/contact.ts`). No es secreto: es público en la web.

## Datos personales

- No hay formulario ni base de datos: la web no recoge datos personales.
- Web Analytics no usa cookies ni identifica al visitante, así que no hace falta banner de cookies (D-07).
- La conversación por WhatsApp o por teléfono ocurre fuera de la web; la Política de privacidad lo explica (paso 3.1).

## Mapa de carpetas (propuesta)

Diseño atómico ligero y patrón contenedor-presentacional solo donde haya lógica (p. ej., construir los enlaces de contacto). Los textos se separan de los componentes.

| Ruta | Contenido |
|---|---|
| `src/app/` | Rutas (App Router): `page.tsx`, `layout.tsx`, `whatsapp/`, `llamar/`, `aviso-legal/`, `politica-privacidad/` |
| `src/components/atoms/` | Piezas mínimas: botón, enlace, título, icono |
| `src/components/molecules/` | Combinaciones pequeñas: par de CTA, tarjeta de servicio, tarjeta de proyecto, paso del proceso |
| `src/components/sections/` | Una sección de la landing por archivo (Hero, Problem, Services, Process, Projects, About, FinalCta, Footer) y el botón fijo de WhatsApp |
| `src/content/` | Textos de la web en español como datos tipados (servicios, proyectos, pasos, experiencia) |
| `src/config/` | Configuración pública: datos de contacto y URL del sitio |
| `src/lib/` | Funciones puras: construcción de enlaces `wa.me` y `tel:` |
| `public/` | Imágenes, `_headers` y `_redirects` de Cloudflare Pages |
| `tests/e2e/` | Pruebas E2E con Playwright |
| `tests/architecture/` | Tests de contrato de la configuración del repositorio (p. ej., el flujo de CI, D-47) |
| `.github/workflows/` | Flujos de GitHub Actions: CI (D-44) |

Los tests unitarios viven junto al código (`*.test.ts(x)`).

## Estrategia de pruebas

Strict TDD en cada paso de código (D-01).

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitario | Vitest | Funciones puras de `src/lib/` (enlaces `wa.me` y `tel:`, codificación del mensaje) y la validez del contenido tipado |
| Componente | Vitest + React Testing Library | Cada sección muestra su contenido; los CTA apuntan a `/whatsapp` y `/llamar`; enlaces legales del pie; jerarquía de encabezados y nombres accesibles |
| E2E | Playwright | Sobre el build estático servido localmente: la landing carga, los CTA llevan a las páginas intermedias y estas redirigen al destino correcto; botón fijo visible en un viewport móvil; páginas legales accesibles desde el pie |
| Visual | MCP de Playwright y skills de diseño | Revisión en móvil y escritorio en los pasos de diseño y contenido |

### Cómo se sirve `out/` en las pruebas E2E

- `pnpm test:e2e` ejecuta `next build` una sola vez y después `playwright test`.
- Playwright arranca `serve` sobre `out/` en el puerto 4173 (`pnpm exec serve out -l 4173 --no-port-switching --no-clipboard`) y reutiliza un servidor ya activo salvo que exista la variable `CI`.
- `serve` limpia las extensiones `.html` de las URL, como Cloudflare Pages; `trailingSlash` queda en `false` (D-40).
- `next start` no sirve para esto: no es válido con `output: 'export'`.
- Los proyectos son `mobile` (Pixel 7) y `desktop` (Desktop Chrome); los tests unitarios de Vitest no recogen `tests/e2e/` (D-38, D-39).
- `next-env.d.ts` se genera y no se versiona; `pnpm typecheck` ejecuta antes `next typegen` (D-41).

### Carpetas existentes

Tras el paso 0.3 solo existen `src/app/`, `tests/e2e/`, `tests/architecture/` y `.github/workflows/`. El resto del mapa anterior se crea al usarse por primera vez, sin `.gitkeep` (D-42).

## Integración continua

El flujo `.github/workflows/ci.yml` (D-44 a D-47) se ejecuta en `pull_request` hacia `main`, `push` a `main` y `workflow_dispatch`. Tiene dos jobs en `ubuntu-latest` que corren en paralelo:

- `checks`: `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build`, en ese orden.
- `e2e`: instala Chromium con sus dependencias (`playwright install --with-deps chromium`), cachea `~/.cache/ms-playwright` por el hash de `pnpm-lock.yaml` y ejecuta `pnpm test:e2e`. Si falla, sube `test-results/` como artefacto 7 días.

Node sale de `.nvmrc` y pnpm de `packageManager`; la instalación usa `--frozen-lockfile`. El despliegue no forma parte del flujo (D-29, paso 0.4).

**Paso manual (no automatizado).** En GitHub, Settings > Branches (o Rulesets), crear una regla para `main` que exija PR, exija los checks `checks` y `e2e`, y exija la rama actualizada antes de fusionar.

## Secretos

- Hoy no hay secretos: todo lo que usa la web es público.
- Si aparecen (p. ej., un token de Cloudflare para desplegar desde CI), viven solo en el proveedor de CI o en `.env.local`, nunca en el repositorio. `.env.example` solo lleva nombres.

## Abierto

| Tema | Se decide en |
|---|---|
| Canal de despliegue (D-29) | Paso 0.4 |
| Mecanismo de las páginas de redirección (D-28) | Paso 3.2 |
| Dirección visual (D-20) | Paso 1.1 |

Ver también `docs/DECISIONS.md`.
