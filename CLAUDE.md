# Ignacio Jiménez — guía para Claude Code

Landing page de captación de clientes para los servicios freelance de Ignacio Jiménez: **webs para negocios** y **automatizaciones a medida** de procesos repetitivos o tediosos. Los visitantes llegan sobre todo por recomendación (con confianza prestada) y desde el móvil; la página debe confirmar esa confianza y hacer que contactar por WhatsApp o por teléfono sea inmediato. Dominio: `ignaciojimenezramirez.com`.

## Antes de empezar

1. Leer `docs/ROADMAP.md` (paso actual), `docs/ARCHITECTURE.md` y `docs/DECISIONS.md`.
2. Un paso por sesión, salvo que sean triviales.
3. Leer `AGENTS.md`, que genera `next dev` (D-43):

@AGENTS.md

## Stack

Next.js (App Router) + React + TypeScript estricto + Tailwind, con exportación estática (`output: 'export'`) · pnpm · Cloudflare Pages (plan gratuito) · Cloudflare Web Analytics · Herramientas: ESLint, Vitest + React Testing Library, Playwright (y su MCP) y las skills de diseño.

## Reglas no negociables

1. Cada paso de código es un ciclo SDD completo (`/gentle-sdd-new <cambio>`: explore → propose → spec → design → tasks → apply → verify → archive) con Strict TDD. Los artefactos van a Engram; no hay carpeta `openspec/` (D-01).
2. Ante una ambigüedad de producto o una decisión abierta, preguntar antes de decidir: antes de la propuesta y después del diseño.
3. Una rama por fase (`feature-N-nombre`) y un único PR por fase. Commits convencionales, sin atribución a IA. Nunca `push` sin permiso.
4. Ninguna clave ni secreto llega al repositorio: `.env.local` se ignora y `.env.example` solo lleva nombres.
5. El sitio es 100 % estático: nada que necesite servidor en tiempo de ejecución (D-04).
6. Sin formulario de contacto ni reserva de calendario. Los CTA son WhatsApp (principal) y llamada (secundario) (D-11).
7. Sin precios en la web (D-12). Sin datos confidenciales de empleos anteriores (D-14).
8. Documentación en español; código, nombres de archivo y cambios SDD en inglés (D-02).

## Comandos

| Comando | Estado |
|---|---|
| `pnpm dev` | disponible: servidor de desarrollo de Next.js |
| `pnpm build` | disponible: genera la exportación estática en `out/` |
| `pnpm lint` | disponible: `eslint . --max-warnings=0` (cualquier aviso falla) |
| `pnpm typecheck` | disponible: `next typegen && tsc --noEmit` |
| `pnpm test` | disponible: Vitest en una sola pasada (`src/**/*.test.ts(x)`) |
| `pnpm test:e2e` | disponible: `next build` y Playwright sobre `out/` (puerto 4173) |
| `pnpm lighthouse` | disponible: `next build` y Lighthouse x3 sobre `/` (local, no en la CI; Node >= 22.19) |

## Registro obligatorio

Al terminar cada tarea, actualizar el documento que corresponda:

| Tipo de trabajo | Documento a actualizar |
|---|---|
| Progreso del paso, notas, desviaciones del plan | `docs/ROADMAP.md` (campo Notas del paso y registro de desviaciones) |
| Decisión de arquitectura, de stack, de producto o de diseño | `docs/DECISIONS.md` |
| Cambio estructural (carpetas, rutas, despliegue, medición) | `docs/ARCHITECTURE.md` |

Lo que el agente hizo mal sin darse cuenta lo anotan las personas tras la revisión.

## Documentos

- [`docs/ROADMAP.md`](docs/ROADMAP.md): fases, pasos y registro de desviaciones.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): stack, despliegue y DNS, estructura de la página, medición, carpetas y pruebas.
- [`docs/DECISIONS.md`](docs/DECISIONS.md): decisiones tomadas y abiertas.
