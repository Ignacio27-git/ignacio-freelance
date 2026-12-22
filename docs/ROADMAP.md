# Hoja de ruta

Secuencia de pasos para construir la landing con Claude Code: objetivo de cada paso, cambio SDD, entregables, dependencias y espacio para anotar lo ocurrido.

Es un documento vivo. Los pasos se reordenan, se parten o se descartan según avance el desarrollo. Cuando eso pase, se anota el motivo en la propia entrada y en el registro de desviaciones del final.

**Estados:** `[ ]` pendiente · `[~]` en curso · `[x]` hecho · `[-]` descartado

---

# Contexto

**El producto.** Landing de captación para los servicios freelance de Ignacio Jiménez: webs para negocios y automatizaciones a medida (D-09). Los visitantes llegan por recomendación y desde el móvil (D-10).

**La conversión.** WhatsApp como CTA principal y llamada como secundario; sin formulario ni calendario (D-11). Sin precios; gancho «primera consulta sin compromiso» (D-12).

**La página.** Una sola página con ocho secciones y botón fijo de WhatsApp en móvil (D-17), más Aviso legal y Política de privacidad (D-18).

**Stack.** Next.js con exportación estática en Cloudflare Pages, con Cloudflare Web Analytics (D-03 a D-08).

---

# Cómo trabajamos

- Un paso por sesión de Claude Code, salvo que sean triviales.
- Cada paso pendiente lleva un **Prompt de arranque** listo para pegar en una sesión nueva. Si el paso cambia, se actualiza su prompt en el mismo commit.
- Cada paso de código es un ciclo SDD completo (`/gentle-sdd-new <cambio>`) con Strict TDD; los artefactos van a Engram (D-01).
- Ante una ambigüedad de producto se pregunta antes de la propuesta y después del diseño.
- Una rama por fase (`feature-N-nombre`) y un único PR por fase. Commits convencionales, sin atribución a IA y sin `push` sin permiso.
- Al terminar cada tarea, el agente actualiza los documentos según el registro obligatorio de `CLAUDE.md`.

---

# Fase 0 — Cimientos

Rama: `feature-0-foundations`. Al terminar esta fase hay un esqueleto probado que se despliega en el dominio.

## [x] 0.1 · Documentos de planificación

**Objetivo.** Escribir la documentación que Claude Code leerá antes de cada sesión. Sin código.

**Cambio SDD.** Ninguno: solo documentación.

**Entregables.**
- `CLAUDE.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md` y `docs/ARCHITECTURE.md`.
- Las decisiones confirmadas quedan como «Tomada» y las pendientes como «Abierta» con su paso.
- Resolver D-25 (`.atl/`) antes del primer commit.

**Depende de.** Nada.

**Notas:** 2026-11-27 · Documentos redactados y revisados por el usuario. Se aceptan las adiciones del redactor: paso 0.3 de CI, D-27 y D-28 como abiertas, y D-30 a D-32 como tomadas. Paso cerrado.

---

## [x] 0.2 · Esqueleto Next.js y herramientas

**Objetivo.** Proyecto Next.js con exportación estática, TypeScript estricto, Tailwind, ESLint, Vitest y Playwright, sin contenido.

**Cambio SDD.** `app-skeleton`

**Entregables.**
- Next.js (App Router) + Tailwind con pnpm y `output: 'export'`; carpetas según `docs/ARCHITECTURE.md`.
- Un test de ejemplo de Vitest y otro de Playwright (sobre el build estático) en verde.
- `dev`, `build`, `lint`, `typecheck`, `test` y `test:e2e` pasan en limpio.
- Después: volver a ejecutar `/gentle-sdd-init` para activar Strict TDD con las herramientas ya instaladas.

**Depende de.** 0.1.

**Notas:** 2026-11-27 · Cambio SDD `app-skeleton` aplicado con Strict TDD. Las seis órdenes (`dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`) pasan en limpio; `lint` con cero avisos.
- Evidencia rojo → verde. Unitario: `src/app/page.test.tsx` falló primero con «Failed to resolve import "@/app/page"» y pasó (2 tests) al crear `page.tsx`. E2E: `tests/e2e/home.spec.ts` falló primero porque `next build` no encontraba un *root layout* y pasó (4 tests: Pixel 7 y Desktop Chrome) al crear `layout.tsx`.
- Versiones fijadas exactas. Tras cerrar el paso se realinearon con las probadas en Worth4Team: Node 22, pnpm 11.25.0, TypeScript 5.9.3, ESLint 9.39.5, jsdom 30.1.3, `@testing-library/jest-dom` 7.0.1, `@types/node` 22.20.5, Vitest 5.1.1 y Vite 8.3.8 (D-33, D-34, D-35, D-37, D-38). Las seis órdenes vuelven a pasar en limpio con Node 22.17.0 y no hizo falta tocar ninguna configuración.
- Con ESLint 9.39.5 `pnpm peers check` no encuentra problemas de dependencias *peer* (con ESLint 10 había avisos de plugins de la configuración de Next); el lint detecta errores y avisos (comprobado con un archivo temporal). pnpm marca ESLint 9.39.5 como obsoleto (*deprecated*), sin efecto en el lint.
- jsdom 30.1.3 declara `engines.node` `^22.22.2 || ^24.15.0 || >=26.0.0`: el Node 22.17.0 local quedaba por debajo, aunque pnpm no avisaba y los tests pasaban. Resuelto en el paso 4.1: Node local actualizado a 22.23.5.
- pnpm 11.25.0 no pidió aprobar ningún script de instalación: no se añadió `allowBuilds` ni `onlyBuiltDependencies`. Se eliminó del `pnpm-lock.yaml` el documento inicial que fijaba pnpm 12.23.0 (`packageManagerDependencies`), que pnpm 11 no reescribe.
- Se añadió `"type": "module"` a `package.json` para que Vite 8 cargue `vitest.config.ts` sin el aviso de CommonJS.
- `next dev` genera un `AGENTS.md` propio de Next cuando detecta un agente de IA; se versiona y `CLAUDE.md` lo importa (D-43).
- Pendiente tras este paso: volver a ejecutar `/gentle-sdd-init` para refrescar el contexto de pruebas.

**Prompt de arranque.**

```text
/gentle-sdd-new app-skeleton
Paso 0.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: esqueleto Next.js (App Router) con output: 'export', TypeScript estricto, Tailwind,
ESLint, Vitest + React Testing Library y Playwright sobre el build estático, con pnpm.
Fija versiones y explícame cómo se sirve out/ para Playwright antes de decidir.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 0.3 · Integración continua

**Objetivo.** Que cada PR ejecute lint, typecheck, tests y build de forma automática.

**Cambio SDD.** `ci-pipeline`

**Entregables.**
- Flujo de GitHub Actions con `lint`, `typecheck`, `test`, `build` y, si se decide, `test:e2e`.
- Resolver la parte de CI de D-29.

**Depende de.** 0.2.

**Notas:** 2026-11-27 · Cambio SDD `ci-pipeline`, rama `feature-0-foundations`.
- Archivos: `.github/workflows/ci.yml`, `tests/architecture/ci-workflow.contract.test.ts` y `vitest.config.ts` (incluye `tests/architecture/**`). Decisiones D-44 a D-47; D-29 queda partida (CI cerrada aquí, canal de despliegue abierto hasta 0.4).
- Entregable «si se decide»: `test:e2e` se incluye, como job `e2e` paralelo.
- Versiones de acciones verificadas con `git ls-remote --tags` el 2026-11-27: `actions/checkout@v7`, `actions/setup-node@v7`, `pnpm/action-setup@v6`, `actions/cache@v6` y `actions/upload-artifact@v7`. El README de `pnpm/action-setup` v6 confirma que `version` puede omitirse si `packageManager` declara pnpm 11 o superior.
- Artefacto de fallo: se sube `test-results/` (trazas) 7 días con `if: failure()`; `playwright.config.ts` no se modifica.
- Evidencia rojo → verde: el test de contrato falló primero con 15 de 18 tests en rojo por falta de `ci.yml` y pasó (18 tests) al crearlo. El primer `pnpm typecheck` detectó un error de tipos del test (`noUncheckedIndexedAccess`), corregido en un commit aparte.
- Resultado local: `pnpm lint`, `pnpm typecheck`, `pnpm test` (2 archivos, 18 tests), `pnpm build` y `pnpm test:e2e` (4 tests) pasan.
- **Ejecución remota en GitHub: en verde.** 2026-11-28 · Tras el push aprobado de `feature-0-foundations` se abre el PR de la fase 0 contra `main` en borrador; `checks` y `e2e` pasan en verde (confirmado por el usuario en el PR; el repositorio es privado y no se consultó la API). Un push a una rama de trabajo no dispara el flujo: hace falta el PR contra `main`.
- Pendiente manual: activar la protección de `main` con `checks` y `e2e` como comprobaciones obligatorias (ver `docs/ARCHITECTURE.md`, «Integración continua»).
- Paso cerrado.

**Prompt de arranque.**

```text
/gentle-sdd-new ci-pipeline
Paso 0.3 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: flujo de GitHub Actions que ejecute lint, typecheck, test y build en cada PR.
Plantéame si incluye test:e2e y si el despliegue a Cloudflare sale de aquí o de la integración
Git de Cloudflare Pages (D-29).
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 0.4 · Despliegue en Cloudflare Pages y dominio

**Objetivo.** El esqueleto se publica en Cloudflare Pages y responde en `ignaciojimenezramirez.com`.

**Cambio SDD.** `cloudflare-deploy`

**Entregables.**
- Proyecto de Cloudflare Pages conectado al repositorio mediante la integración Git (D-29), con vistas previas por PR.
- Zona de Cloudflare creada y *nameservers* de Cloudflare configurados en Vercel (D-06), tras revisar los registros DNS existentes.
- Dominio raíz y `www` con HTTPS; `www` redirige al raíz.
- Mientras no haya contenido, el sitio publicado no se indexa (`noindex`). _Superado en el paso 3.3: el `noindex` queda solo en el alias `pages.dev` (D-119)._
- Pasos manuales del panel documentados en `docs/ARCHITECTURE.md`.

**Depende de.** 0.2 (y 0.3 si el despliegue sale de CI).

**Notas:** 2026-11-30 · Cambio SDD `cloudflare-deploy`, ramas `feature-0-foundations` y `feature-0-cloudflare-closeout`. **Cerrado: procedimiento manual completado por el usuario y verificado por el agente.**
- Archivos: `public/_headers`, `tests/architecture/cloudflare-deploy.contract.test.ts`, `docs/ARCHITECTURE.md` (sección «Despliegue»), `docs/DECISIONS.md` y este documento. Decisiones D-29 (cerrada: integración Git de Pages) y D-48 a D-54.
- Evidencia rojo → verde: el test de contrato falló primero (8 de 17 tests en rojo por falta de `public/_headers`) y pasó (17 tests) al crearlo. `pnpm build` copia el archivo a `out/_headers` (idéntico al original).
- Procedimiento manual (`docs/ARCHITECTURE.md`, «Puesta en marcha»): completado por el usuario y verificado por el agente.
- Pages: proyecto `ignacio-freelance` con integración Git. El primer build verde fue sobre el merge commit 9fb8bd7 del PR #1, con Node 22.23.4 y pnpm 11.25.0 detectado desde `packageManager` (no hizo falta `PNPM_VERSION`; D-51 confirmada); el log muestra «Parsed 2 valid header rules».
- Verificación: `pages.dev` y el dominio raíz sirven todas las cabeceras de `_headers`, con `/_next/static/*` como `immutable` y sin HSTS. `www` redirige al raíz con 301 (Redirect Rule, conserva ruta y consulta; verificado contra el borde de Cloudflare) y HTTP redirige a HTTPS con 301. SSL/TLS en Full (strict).
- DNS: *nameservers* `beau` y `nelly` (`ns.cloudflare.com`) publicados en el registro `.com`; DNSSEC activado (DS 2371, algoritmo 13, digest 2, publicado). El DNS de Vercel solo tenía registros gestionados por Vercel (sin MX ni TXT), así que no se copió nada.
- Vercel: proyecto antiguo `portfolio-ignacio` pausado (no borrado) y con los dominios quitados.
- GitHub: Actions sin *secrets* de Cloudflare; ruleset `protect-main` (PR obligatorio, 0 aprobaciones, checks `checks` y `e2e` obligatorios, sin *force push*) en vigor (D-54).
- Web Analytics activado en Metrics. La baliza se inyecta en el siguiente despliegue (el de esta fusión de cierre): PENDIENTE de comprobar tras fusionar que el HTML servido contiene `cloudflareinsights`.
- Gotcha: «Retry deployment» en Pages reconstruye el mismo commit; para publicar cambios hace falta un commit nuevo en `main`.

**Prompt de arranque.**

```text
/gentle-sdd-new cloudflare-deploy
Paso 0.4 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: publicar el build estático en Cloudflare Pages y servirlo en ignaciojimenezramirez.com
(dominio registrado en Vercel, nameservers a Cloudflare, D-06).
Guíame paso a paso por lo que haya que hacer a mano en los paneles de Vercel y Cloudflare y no
toques nada sin que te confirme. Ningún token llega al repositorio.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

# Fase 1 — Dirección visual

Rama: `feature-1-visual-direction`. Al terminar esta fase hay un estilo aprobado y sus piezas base.

## [x] 1.1 · Dirección visual

**Objetivo.** Elegir estilo, paleta y tipografía para un público de empresarios que llega desde el móvil y por recomendación.

**Cambio SDD.** Ninguno si el resultado es solo una referencia estática (como en el proyecto hermano); se confirma al empezar.

**Entregables.**
- Alternativas presentadas con la skill `impeccable` y una elegida por el usuario (D-20).
- Estilo de la foto de «Sobre mí» decidido (D-21).
- Registro de la dirección en `docs/DECISIONS.md`.

**Depende de.** 0.1.

**Notas:** 2026-11-30 · Sin cambio SDD (D-56); se entrega en la rama `feature-1-visual-direction`. **Cerrado.**
- Archivos: `PRODUCT.md`, `DESIGN.md` y `.impeccable/design.json` (sistema derivado de la referencia), `.impeccable/surfaces/src-app-page-tsx.md` (contrato de dirección) y `docs/design/reference.html` (página completa, textos provisionales). Decisiones D-20, D-55 a D-57 tomadas; D-21 con el estilo decidido y D-58 (monograma «IJ») abierta.
- Proceso con `impeccable`: entrevista de producto (tuteo, sin activos de marca, evitar aire de agencia, de startup tecnológica, amateur o llamativo; primera creencia: «es una persona de fiar»), sorteo de direcciones y panel de decisión. Alternativas: «La placa de azulejo» (asignada por el sorteo), «La tarjeta de visita» (la favorita de la skill), «El cartel de fiestas» (retador competitivo), cinco retadores descartados y el estándar de la categoría. **Elegida: «La tarjeta de visita» (D-20).**
- Sin generación de imágenes en el entorno: camino *code-led*; las alternativas se presentaron como bocetos HTML de la primera pantalla en móvil.
- Revisión final independiente: veredicto `fix` con 5 correcciones (reverso de la tarjeta en el CTA final, relevo del botón fijo con el CTA final, fila «Web» sin acción sustituida por «Compartir esta tarjeta», alineación de la lista de problemas y tamaño de las capturas de proyectos). Tras aplicarlas, `ship` con las 5 resueltas. Detector de la skill sin avisos; primera pantalla comprobada en 390×844 y 1440×900.
- Pendiente para pasos siguientes: foto real (D-21, paso 2.4), capturas de los tres proyectos (paso 2.3), confirmar el monograma (D-58, paso 1.2) y fuentes con `next/font` en lugar de Google Fonts (paso 1.2).

**Prompt de arranque.**

```text
Paso 1.1 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: dirección visual de la landing (D-20) con la skill impeccable. Público: empresarios
que llegan por recomendación, desde el móvil. Preséntame alternativas y elijo yo.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 1.2 · Sistema de diseño base

**Objetivo.** Trasladar la dirección elegida a tokens de Tailwind y componentes base.

**Cambio SDD.** `design-system`

**Entregables.**
- Tokens (color, tipografía, espaciado) con contraste AA comprobado.
- Átomos: botón (principal y secundario), enlace, título e icono, con sus tests.
- Fuentes con `next/font`.

**Depende de.** 0.2, 1.1.

**Notas:** 2026-11-30 · Cambio SDD `design-system` implementado en la rama `feature-1-visual-direction` con Strict TDD; verificado con `sdd-verify` (PASS WITH WARNINGS, sin CRITICAL) y archivado. **Cerrado.** D-58 resuelta (monograma «IJ» confirmado) y D-59 a D-65 tomadas.
- Tokens en `src/app/globals.css` (`@theme`), fuente variable Hanken Grotesk con `next/font/google` y `viewport` en `src/app/layout.tsx`; átomos `Button`, `Link`, `Heading`, `Text`, `Icon` y `Monogram` en `src/components/atoms/`; ayudantes `contrast`, `cx` y `safe-rel` en `src/lib/`.
- El contraste AA se comprueba en `src/app/design-tokens.test.ts` (14 parejas leídas de `globals.css`); `hygiene.test.ts` vigila que los átomos no usen hex, `outline-none` ni peso 600.
- Entrega en un único PR con la etiqueta `size:exception` (el usuario lo aprobó): unas 1100 a 1400 líneas entre tests, CSS, átomos y documentación.
- La comprobación visual con el MCP de Playwright sobre una ruta temporal (no versionada, eliminada antes del commit) está hecha: a 412 px y 1280 px los estilos calculados coinciden con DESIGN.md y el anillo de foco es `focus-on-desk` sobre el escritorio y `green` dentro de `data-surface="card"`.
- Verificación final (`sdd-verify`, PASS WITH WARNINGS, sin CRITICAL): lint sin avisos, typecheck, 104 tests, build, 4 e2e y ninguna petición a fuentes externas en `out/`; las 14 parejas de contraste AA cumplen.
- Desviación UA-1.f: Enter se comprueba con el elemento nativo y el foco, sin simular la pulsación (no hay `user-event` como dependencia).

**Prompt de arranque.**

```text
/gentle-sdd-new design-system
Paso 1.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: tokens de Tailwind y átomos base según la dirección visual del paso 1.1 (D-20):
DESIGN.md, .impeccable/design.json y docs/design/reference.html. Resuelve antes D-58 (monograma).
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

# Fase 2 — Contenido de la landing

Rama: `feature-2-landing-content`. Al terminar esta fase la landing tiene sus ocho secciones (D-17).

## [x] 2.1 · Hero, contacto y botón fijo

**Objetivo.** Primera pantalla con nombre, frase de valor y los dos CTA, y el botón fijo de WhatsApp en móvil.

**Cambio SDD.** `hero-contact`

**Entregables.**
- `src/config/contact.ts` y funciones puras de enlaces `wa.me` y `tel:` con tests.
- Sección Hero y botón fijo de WhatsApp en móvil.
- Los CTA apuntan a `/whatsapp` y `/llamar` (las páginas intermedias llegan en 3.2; hasta entonces pueden enlazar directo).
- Resolver D-22 (número) y D-27 (mensaje predefinido).

**Depende de.** 1.2.

**Notas:** 2026-12-01 · Cambio SDD `hero-contact` aplicado con Strict TDD en la rama `feature-2-landing-content`. Verificado con `sdd-verify` (PASS WITH WARNINGS, sin CRITICAL), comprobación manual en móvil superada el 2026-12-01 y archivado (`sdd/hero-contact/archive-report`). **Cerrado.** D-22 y D-27 cerradas; D-66 a D-73 tomadas; D-20 y D-65 enmendadas.
- Construido: `src/config/contact.ts` (número, `isPlaceholder` y rutas), `src/lib/contact-links.ts` (`buildWhatsAppUrl`, `buildTelHref`, `isE164`; E.164 estricto, sin normalizar), `src/content/hero.ts` (textos finales), `src/components/sections/Hero.tsx` y `WhatsAppDock.tsx`, `viewportFit: 'cover'` y `formatDetection.telephone: false` en el layout, hueco del botón fijo en `globals.css` y la opción `allowReferrer` en `Button`, `Link` y `safe-rel.ts`. Los CTA apuntan a `/whatsapp` y `/llamar`, que llegan en 3.2.
- Tests nuevos: configuración, enlaces, contenido, Hero, botón fijo, higiene de `sections/`, contrato de fuente única del número (`tests/architecture/contact-single-source.contract.test.ts`) y E2E sobre el build (enlaces por atributo, `rel`, `format-detection`, `viewport-fit`, foco visible, botón fijo pegado al borde, hueco inferior y corte en 1023/1024 px).
- Evidencia rojo → verde en los tests de `safe-rel`, `Button`, `Link`, `contact`, `contact-links`, Hero, botón fijo y layout. Los tests de higiene y de fuente única se escribieron junto con la implementación y pasaron a la primera; el E2E no se ejecutó en rojo contra la página anterior.
- Verificación local de la implementación: lint sin avisos, typecheck, 22 archivos y 164 tests unitarios y 14 E2E en verde (8 omitidos por estar limitados a un proyecto de Playwright).
- Pendiente: **sustituir el número provisional `+34 600 000 000` por el real antes del paso 3.3**, donde un test fallará mientras `isPlaceholder` sea `true` (D-22). Hasta entonces el sitio sigue con `noindex`. _Actualizado en 3.3: el número real sale del entorno de build y ya no se versiona (D-120)._
- Prueba manual en teléfono real (2026-12-01): superada. El botón fijo no tapa contenido, el número no se enlaza automáticamente y el final de la página no queda oculto.
- Aclaraciones de la especificación fusionadas al archivar: MD-2.b mide el contenedor fijo `[data-testid=whatsapp-dock]` y LV-2.b se refiere al último elemento enfocable anterior al botón fijo.
- Seguimientos no bloqueantes (verify): falta la tabla de evidencia TDD en el informe de apply; las pruebas de HS-6.b y MD-4.a dependen de clases de Tailwind; el anillo de foco del CTA del Hero se comprueba solo en escritorio; el Hero usa `<header>` dentro de `<main>` (valorar `<section>`).

**Prompt de arranque.**

```text
/gentle-sdd-new hero-contact
Paso 2.1 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: Hero con CTA de WhatsApp y llamada, y botón fijo de WhatsApp en móvil (D-11, D-17).
Necesito decidir antes el número (D-22) y el mensaje predefinido (D-27).
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 2.2 · Problema y servicios

**Objetivo.** Explicar el problema del visitante y los dos servicios con ejemplos concretos.

**Cambio SDD.** `problem-services`

**Entregables.**
- Secciones Problema y Servicios, con los textos en `src/content/`.
- Ejemplos de webs y de automatizaciones en lenguaje de negocio.

**Depende de.** 2.1.

**Notas:** 2026-12-01 · Cambio SDD `problem-services` aplicado con Strict TDD en la rama `feature-2-landing-content`. Verificado con `sdd-verify` (PASS WITH WARNINGS, sin CRITICAL) y archivado (`sdd/problem-services/archive-report`). **Cerrado.** D-74 a D-80 tomadas (Q1 a Q10 y OD-1 a OD-5).
- Pendiente manual (no bloqueante): comprobar en un dispositivo móvil real que los iconos `browser` y `loop` se leen bien a 22 px. Solo hay capturas de Playwright sobre `out/`, no verificación en dispositivo.
- Construido: `src/content/problem.ts` y `services.ts` (textos aprobados al pie de la letra), `src/components/sections/Problem.tsx` y `Services.tsx`, los iconos `browser` y `loop` en `Icon.tsx` (dibujados para el proyecto, sin Lucide ni dependencia nueva) y `page.tsx` con el orden Hero, Problem, Services, botón fijo.
- Tests nuevos: contenido, átomo `Icon`, secciones, higiene de `sections/` ampliada a los dos módulos de contenido, composición de la página (esquema de títulos h1, h2, h2, h3, h3 y orden de `<main>`) y E2E de una columna por debajo de 760 px y dos desde 760 px, servicios apilados en móvil y sin desbordamiento horizontal.
- Evidencia rojo → verde: contenido y secciones fallaron por módulo inexistente; `Icon`, página y E2E fallaron contra el código anterior (8 fallos E2E nuevos con la página sin componer, 14 existentes en verde) y pasaron tras implementar.
- Comprobación visual (biblioteca de Playwright sobre `out/` en el puerto 4173, 390 y 1280 px): el icono del navegador se lee como ventana con barra y dos puntos, distinto del globo; el del bucle se lee como dos flechas circulares. A 22 px ambos son legibles, así que no hizo falta tocar la geometría. Sin aspecto de tarjeta, regla de 2 px sobre icono y título, corte a dos columnas en 760 px, sin desbordamiento. Es una comprobación manual no reproducible en CI; las herramientas MCP de Playwright no estaban disponibles en la sesión de apply.
- Lint sin avisos, typecheck, 26 archivos y 191 tests unitarios y E2E en verde (resultado exacto en el informe de apply).
- Especificación archivada: se crean `sdd/specs/problem-section`, `sdd/specs/services-section` y `sdd/specs/home-page` (requisitos HP-*), y se amplía `sdd/specs/ui-atoms` con UA-4 (iconos `browser` y `loop`). Los requisitos HP-* se cruzan con `hero-section` y `mobile-whatsapp-dock`, que no se modifican.
- Seguimientos no bloqueantes (verify): HP-3.a comprueba el conjunto de `href` ordenado, no el orden del DOM (desviación registrada abajo); los nombres de archivo siguen D-80; las casillas abiertas del diseño quedaron resueltas por OD-1 a OD-5 (confirmadas el 2026-12-01).
- Desviaciones registradas abajo: iconos frente a «filetes, no cajas», nombres de archivo y orden de los `href` en el test de la página.

**Prompt de arranque.**

```text
/gentle-sdd-new problem-services
Paso 2.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: secciones Problema y Servicios (webs y automatizaciones con ejemplos concretos).
Propónme los textos y los apruebo antes de implementar.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 2.3 · Cómo trabajo y proyectos

**Objetivo.** Mostrar el proceso y los proyectos propios como prueba.

**Cambio SDD.** `process-projects`

**Entregables.**
- Sección Cómo trabajo: consulta gratuita → propuesta a medida → desarrollo y entrega.
- Sección Proyectos: buscahogar e ignacioymaria contados por el problema resuelto (D-13). Worth4Team queda fuera hasta que esté terminado (D-85).

**Depende de.** 2.1.

**Notas:** 2026-12-01 · Cambio SDD `process-projects` aplicado con Strict TDD en la rama `feature-2-landing-content`. Verify: PASS WITH WARNINGS, 0 CRITICAL. Cambio archivado. D-81 a D-87 tomadas.
- Construido: `src/content/process.ts` (export `howIWork`, para no ocultar el global `process` de Node) y `projects.ts` (textos aprobados al pie de la letra), `src/components/sections/Process.tsx` y `Projects.tsx`, `page.tsx` con el orden Hero, Problem, Services, Process, Projects, botón fijo, y dos capturas en `public/projects/`.
- Capturas: el usuario aprobó las dos (buscahogar de la demo pública, con filtro de alquiler en Granada; ignacioymaria en producción con datos sustituidos en el DOM por otros inventados, sin escrituras en ningún backend). La captura de Worth4Team se descartó al retirar el proyecto.
- Tests nuevos: contenido y alts, formato de las imágenes (RIFF/WEBP, 1200 × 900, menos de 150 KB), secciones, higiene ampliada, composición de la página (esquema de 12 títulos: h1, h2, h2, h3, h3, h2, h3 ×3, h2, h3 ×2) y E2E de pasos, proyectos, carga de imágenes y sin desbordamiento. Evidencia rojo → verde en contenido, secciones y página; el test de imágenes y el E2E se escribieron con el código ya verde.
- Pendiente: volver a añadir Worth4Team a la sección cuando la aplicación esté terminada (D-85), con su captura y su texto alternativo.
- Desviaciones registradas abajo: Worth4Team fuera y esquema de 12 títulos (la especificación decía 13), sin `molecules/`, alts con la palabra «precio» y excepción de tamaño.

**Prompt de arranque.**

```text
/gentle-sdd-new process-projects
Paso 2.3 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: secciones Cómo trabajo y Proyectos (D-13), contadas por el problema resuelto.
Propónme los textos y las imágenes de cada proyecto y los apruebo antes de implementar.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 2.4 · Sobre mí, CTA final y pie

**Objetivo.** Cerrar la página con la persona, una última llamada a la acción y los enlaces legales.

**Cambio SDD.** `about-closing`

**Entregables.**
- Sección Sobre mí con la experiencia traducida a resultados (D-14) y la foto (D-21).
- CTA final con «primera consulta sin compromiso» (D-12).
- Pie con enlaces a Aviso legal y Política de privacidad.
- Resolver D-24 (nombrar la empresa anterior).

**Depende de.** 2.1.

**Notas:** 2026-12-01 · Cambio SDD `about-closing` aplicado con Strict TDD en la rama `feature-2-landing-content`. Verify: PASS WITH WARNINGS, 0 CRITICAL. Cambio archivado. D-89 a D-95 tomadas; D-21 y D-24 cerradas.
- Construido: `src/config/legal.ts`, `src/content/about.ts`, `final-cta.ts` y `footer.ts`, `src/components/sections/About.tsx`, `FinalCta.tsx` y `Footer.tsx`, `page.tsx` con el orden Hero, Problem, Services, Process, Projects, About, FinalCta, botón fijo, `layout.tsx` con el pie tras `{children}` y el retrato en `public/about/ignacio.webp`.
- Esquema de títulos de la página: 14 (h1, h2, h2, h3, h3, h2, h3 ×3, h2, h3 ×2, h2, h2). Enlaces de la página: cinco (`/llamar` ×2, `/whatsapp` ×3) más los dos legales del pie.
- Estado provisional: los enlaces `/aviso-legal` y `/politica-privacidad` devuelven 404 hasta el paso 3.1; el sitio sigue en `noindex` (D-49, D-92). `/whatsapp` y `/llamar` existen desde el paso 3.2 y también llevan el pie (D-91).
- Tests nuevos: contenido, configuración legal, las tres secciones, pie en el layout (tras `main`, hijo de `body`), composición de la página (14 títulos, 8 hijos en `main`, 5 enlaces, tres de WhatsApp con `noopener` sin `noreferrer`), higiene ampliada, retrato (RIFF/WEBP, 800 × 1000, menos de 150 KB) y E2E de retrato, CTA final, pie, orden de tabulación y despeje del botón fijo. Evidencia rojo → verde en contenido, secciones, layout y página; el E2E se escribió con el código ya verde.
- Retrato: la foto es de estudio sobre fondo gris, no el retrato con luz de día de D-21; el usuario la aportó como suya y se acepta (D-90).
- Desviaciones registradas abajo: foto de estudio, pie dentro de `components/sections/`, renombrado del test de imágenes, dos botones de WhatsApp en móvil, pie en las redirecciones y excepción de tamaño.

**Prompt de arranque.**

```text
/gentle-sdd-new about-closing
Paso 2.4 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: Sobre mí (D-14, D-21), CTA final (D-12) y pie con enlaces legales.
Antes necesito decidir si nombro la empresa anterior (D-24).
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

# Fase 3 — Legal, medición y SEO

Rama: `feature-3-legal-analytics-seo`. Al terminar esta fase la web cumple la ley, mide los contactos y se comparte bien.

## [x] 3.1 · Páginas legales

**Objetivo.** Aviso legal (LSSI) y Política de privacidad (D-18).

**Cambio SDD.** `legal-pages`

**Entregables.**
- Rutas `/aviso-legal` y `/politica-privacidad`.
- Textos con los datos de identificación (D-23) y la explicación de la analítica sin cookies y del contacto por WhatsApp o teléfono.

**Depende de.** 2.4.

**Notas:** 2026-12-01 · Cambio SDD `legal-pages` aplicado con Strict TDD en la rama `feature-3-legal-analytics-seo`, con ocho commits (uno por unidad de trabajo). Verify: PASS WITH WARNINGS, 0 CRITICAL. La frase de la política de privacidad que justificaba la ausencia de aviso de cookies se retiró en 0b58237 (`fix(legal): drop cookie banner justification from privacy copy`). Cambio archivado. D-96 a D-106 tomadas; D-23 sigue abierta (valores reales).
- Construido: `src/config/owner.ts`, `src/lib/legal-owner.ts`, `src/content/legal/` (`types.ts`, `notice.ts`, `privacy.ts`), `src/components/legal/LegalPage.tsx`, las rutas `/aviso-legal` y `/politica-privacidad`, los contratos `owner-single-source` y `launch-readiness`, la higiene ampliada y `tests/e2e/legal.spec.ts`.
- Los enlaces legales del pie dejan de devolver 404 (fin del estado provisional del paso 2.4).
- Los datos del titular son provisionales («[Pendiente: …]», `isPlaceholder: true`) y el teléfono sigue siendo el de D-22.
- **Lista de lanzamiento pendiente (bloquea el lanzamiento, no el merge):** revisión de los textos por una persona con conocimientos legales; consultar con una gestoría las implicaciones fiscales y de Seguridad Social de cobrar sin alta de autónomo; datos reales del titular (D-22, D-23); comprobar en el sitio publicado que no se envía ninguna cookie (`Set-Cookie`); comprobar la entrada de Cloudflare en el registro del Marco de Privacidad de Datos (dataprivacyframework.gov/list); comprobar la FAQ de WhatsApp sobre el chat con enlace (click-to-chat); revisar el texto de «Cookies y medición» cuando el paso 3.2 active la analítica.
- **Para el paso 3.3:** retirar la condición de entorno de `tests/architecture/launch-readiness.contract.test.ts` para que la guarda falle mientras los datos sean provisionales.

**Prompt de arranque.**

```text
/gentle-sdd-new legal-pages
Paso 3.1 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: Aviso legal (LSSI) y Política de privacidad (D-18). Necesito darte antes mis datos
de identificación (D-23). Recuérdame que los textos legales los debe revisar una persona.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 3.2 · Redirecciones de contacto y analítica

**Objetivo.** Contar los clics en WhatsApp y llamada como páginas vistas (D-07, D-08).

**Cambio SDD.** `contact-tracking`

**Entregables.**
- Páginas `/whatsapp` y `/llamar` que redirigen tras registrar la visita, con enlace de respaldo y `noindex` (D-28).
- Cloudflare Web Analytics activo en todas las páginas.
- Test E2E de la redirección.

**Depende de.** 0.4, 2.1.

**Notas:** 2026-12-01 · Cambio SDD `contact-tracking` aplicado con Strict TDD en la rama `feature-3-legal-analytics-seo`, con cinco commits (uno por unidad de trabajo). D-28 cerrada; D-107 a D-110 tomadas.
- Construido: `src/components/contact/` (`schedule-redirect.ts`, `ContactRedirect.tsx`, `ContactInterstitial.tsx`), `src/content/contact-redirect.ts`, las rutas `/whatsapp` y `/llamar`, el contrato `tests/architecture/contact-redirect.contract.test.ts`, la higiene ampliada y `tests/e2e/contact-redirect.spec.ts`. El e2e comprueba la navegación a `tel:` con el evento `Page.frameRequestedNavigation` del protocolo de Chrome (CDP).
- **Pendiente tras el primer despliegue:** comprobar en el panel de Cloudflare Web Analytics que cada visita a `/whatsapp` y `/llamar` cuenta como página vista (D-110). Revisar también el texto de «Cookies y medición» de la política de privacidad ahora que la medición está en uso.
- La analítica activa en todas las páginas es el interruptor de Metrics del proyecto de Pages (paso 7 de la puesta en marcha); no hay código en el repositorio (D-53).

**Prompt de arranque.**

```text
/gentle-sdd-new contact-tracking
Paso 3.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: páginas intermedias /whatsapp y /llamar que cuentan como páginas vistas en
Cloudflare Web Analytics y luego redirigen (D-08). Plantéame el mecanismo (D-28).
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 3.3 · SEO, metadatos e imagen para compartir

**Objetivo.** Que el enlace se vea bien al compartirlo por WhatsApp y que la web se pueda encontrar.

**Cambio SDD.** `seo-metadata`

**Entregables.**
- Título, descripción e idioma; imagen Open Graph; favicon.
- `sitemap.xml` y `robots.txt` (sin las páginas intermedias); se retira el `noindex` global del paso 0.4 (D-49), pero el alias `https://ignacio-freelance.pages.dev/*` mantiene `X-Robots-Tag: noindex` en `public/_headers`.
- Datos estructurados básicos (persona o servicio profesional), si se aprueban.
- Test que falla mientras `contact.phone.isPlaceholder` sea `true` (D-22): el número real debe estar antes de publicar.
- Retirar la condición de entorno de `tests/architecture/launch-readiness.contract.test.ts` (paso 3.1, D-98) para que también falle con los datos del titular provisionales (D-23).

**Depende de.** 2.4, 3.2.

**Notas:**

- Estado: cambio `seo-metadata` verificado (PASS WITH WARNINGS, 0 críticos; 22/22 requisitos y 31/31 escenarios automáticos; `sdd/seo-metadata/verify-report`) y archivado en Engram (`sdd/seo-metadata/archive-report`). Paso hecho; la lista manual de abajo bloquea el lanzamiento, no el merge (mismo criterio que el paso 3.1). Rama `feature-3-legal-analytics-seo`, sin `push`.
- Commits del paso (nueve unidades, un PR, `size:exception` de 1.844 líneas añadidas frente a `10843fc`, 1.739 sin documentación, reconfirmada por el usuario; D-125): `9df6e2c` metadatos y canonical, `54f58b2` `sitemap` y `robots`, `d864138` JSON-LD, `7187209` `noindex` solo en el alias, `a1631cc` marca e imagen para compartir, `f8a07e2` `og:url`, `9c99167` e2e de SEO, `7bdf494` datos desde el entorno, `274307e` guardas de lanzamiento siempre activas.
- Resultado: título, descripción, canonical, Open Graph y Twitter en `out/index.html`; `sitemap.xml` con solo `/`; `robots.txt` sin `Disallow`; imagen 1200 × 630 y conjunto de iconos aprobados por el usuario; JSON-LD `Person` solo en la home (D-111 a D-119).
- El teléfono y los datos del titular ya no están en el repositorio: se leen de variables `SITE_*` en el build (D-120 a D-123). El test «que falla mientras `isPlaceholder` sea `true`» se sustituye por la bandera estricta de Production y por guardas siempre activas sobre datos falsos. La condición de entorno de la guarda desaparece (D-98 sustituida).
- Pruebas: Strict TDD con evidencia rojo → verde por tarea en Engram (`sdd/seo-metadata/apply-progress`). Sin variables, `pnpm build` genera los marcadores «[Pendiente: …]»; con las diez variables y la bandera el build pasa y las páginas legales salen sin ellos; con un grupo incompleto o la bandera sin datos falla nombrando variables y D-22 o D-23, nunca valores.
- `process.loadEnvFile` no sobrescribe variables ya presentes (comprobado en Node 22): un valor del shell gana al de `.env.local`.

**Lista manual del usuario (el agente no puede hacerla; bloquea el lanzamiento, no el merge):**

Antes del despliegue:
- [x] Crear `.env.local` a partir de `.env.example` con los valores reales (se ignora por `.env.*`; no se versiona nunca). Confirmado por el usuario el 2026-12-02: las diez `SITE_*` rellenas.
- [x] Cloudflare Pages > proyecto > Settings > Variables and Secrets > **Production**: las diez `SITE_*` y `SITE_REQUIRE_REAL_DATA=1`. Si los secretos cifrados no llegan al paso de build, usar variables en texto plano (los valores acaban en el HTML público).
- [ ] **Preview**: las mismas diez `SITE_*`, sin `SITE_REQUIRE_REAL_DATA`. Volver a desplegar.

Tras el despliegue:
- [x] `view-source` de `/aviso-legal` y `/politica-privacidad` sin «[Pendiente:»; `/llamar` muestra el número real.
- [x] `curl.exe -sI https://ignacio-freelance.pages.dev` devuelve `x-robots-tag: noindex`; `curl.exe -sI https://ignaciojimenezramirez.com` no devuelve esa cabecera; `www` redirige con 301 al raíz.
- [ ] Vista previa de WhatsApp del dominio raíz con la tarjeta; la URL de `og:image` responde 200 (comprobado; falta la vista previa en WhatsApp).
- [x] Opcional: un build de Production con la bandera y una variable ausente falla nombrando variables y el despliegue anterior sigue activo (observado sin querer; ver notas del paso 4.2).
- [x] Anotar aquí el resultado de estas comprobaciones (2026-12-02, en las notas del paso 4.2).

**Prompt de arranque.**

```text
/gentle-sdd-new seo-metadata
Paso 3.3 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: metadatos, imagen Open Graph para la vista previa de WhatsApp, favicon, sitemap y
robots, compatibles con la exportación estática.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

# Fase 4 — Lanzamiento

Rama: `feature-4-launch`. Al terminar esta fase la web está publicada y lista para compartir.

## [x] 4.1 · Revisión previa al lanzamiento

**Objetivo.** Comprobar rendimiento, accesibilidad y experiencia real en móvil.

**Cambio SDD.** `launch-qa`

**Entregables.**
- Revisión con Lighthouse y de accesibilidad (contraste, foco, nombres accesibles); correcciones.
- Prueba en un móvil real de los enlaces de WhatsApp y llamada.
- Revisión final de textos con el usuario.

**Depende de.** Fases 2 y 3.

**Notas:**
- Cambio `launch-qa` entregado (2026-12-02) con Strict TDD. Quedan pendientes las listas manuales, que bloquean el lanzamiento, no el merge (precedente del paso 3.1).
- Correcciones: aviso oculto «se abre en una pestaña nueva» en los enlaces que abren pestaña (D-130); Hero de `<header>` a `<section>` (D-129); etiqueta a 14 px (D-131); estado «presionado» (D-132).
- Puertas nuevas: axe WCAG 2.2 A/AA en las 5 rutas y en los dos proyectos, siempre activo (D-126); matriz de anchos 320–412 px y horizontal con foco no oculto y objetivos táctiles (D-128); `pnpm lighthouse` local (D-127).
- axe no encontró ninguna violación en la primera pasada. Matriz: 42 pruebas en verde sin cambios de la app.
- Lighthouse (`/`, móvil, 4G simulada, 3 ejecuciones): Rendimiento 0,93 / 1 / 1 (mediana 1); Accesibilidad, Buenas prácticas y SEO = 100 en las tres; LCP mediana 765 ms; CLS 0. PageSpeed Insights (informativo) se ejecuta tras el despliegue.
- Pruebas finales: 444 unitarias y 212 e2e en verde (54 omitidas por diseño: la matriz solo corre en el proyecto móvil).
- Tamaños de `out/` (bytes), antes → después: HTML 161 511 → 163 642; JS 586 907 → 586 923; CSS 27 561 → 27 884; woff2 65 244 → 65 244.
- Node local actualizado de 22.17.0 a 22.23.5 con winget (`OpenJS.NodeJS.22`): lighthouse 13.6.0 exige Node >= 22.19.
- Honestidad del TDD: el paso RED de `scripts/lighthouse-thresholds.test.ts` no se observó, porque la instalación de dependencias era muy lenta y `node_modules` estaba a medias; el test se ejecutó después y pasó (12/12).
- Lista para el móvil real: [`docs/real-device-checklist.md`](real-device-checklist.md).
- **Pendientes que bloquean el lanzamiento, no el merge:**

| Pendiente | Responsable | Estado |
|---|---|---|
| Datos reales D-23 en Cloudflare Production y `SITE_REQUIRE_REAL_DATA=1` | Usuario | Pendiente |
| Revisión legal o de gestoría del aviso legal y de la política de privacidad («Cookies y medición») | Usuario | Pendiente |
| Revisión final de textos con el usuario | Usuario | Pendiente |
| Comprobaciones de Cloudflare del paso 3.3 (lista manual) | Usuario | Pendiente |
| Conteo de `/whatsapp` y `/llamar` en Web Analytics (D-110) | Usuario | Pendiente |
| Comprobación de los iconos de 22 px (paso 2.2) | Usuario | Pendiente |
| Baliza de Web Analytics (paso 0.4) | Usuario | Pendiente |
| Prueba en iOS Safari y Android Chrome (lista de móvil real) | Usuario | Pendiente |
| PageSpeed Insights sobre la URL desplegada (informativo) | Usuario | Pendiente |

**Prompt de arranque.**

```text
/gentle-sdd-new launch-qa
Paso 4.1 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: revisión de rendimiento, accesibilidad y móvil antes del lanzamiento, con correcciones.
Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 4.2 · Cierre de pendientes previos al lanzamiento

**Objetivo.** Resolver todo lo que quedó pendiente en las fases 0 a 4.1 antes de publicar y compartir la URL.

**Cambio SDD.** Ninguno por defecto: comprobaciones y acciones del usuario. Si algún pendiente exige código, se abre un cambio SDD `launch-readiness`.

**Entregables.**
- Revisión del 2026-12-02 sobre el sitio publicado. Producción no sirve la última versión de `main`, que ya incluye la fusión del paso 3.3 (6ff8fbc):
  - El título es solo «Ignacio Jiménez».
  - No hay `description`, Open Graph, Twitter ni `og:image`.
  - El dominio raíz devuelve `x-robots-tag: noindex`, cuando `_headers` solo lo aplica a `pages.dev` (D-49).
  - Hay que revisar en Cloudflare Pages > Deployments por qué no se desplegó, corregirlo y volver a comprobarlo.
- Datos reales: D-23 en `.env.local` y en Cloudflare (Production con `SITE_REQUIRE_REAL_DATA=1`, Preview sin la bandera), y la lista manual del paso 3.3.
- Legal y administración (paso 3.1):
  - Revisión de los textos por una persona con conocimientos legales.
  - Consulta a la gestoría sobre el alta de autónomo.
  - Entrada de Cloudflare en el registro del Marco de Privacidad de Datos.
  - Página de ayuda de WhatsApp sobre el chat con enlace.
  - Texto de «Cookies y medición» con la medición activa.
- Pruebas sobre el sitio publicado:
  - Lista de móvil real (`docs/real-device-checklist.md`).
  - Iconos de 22 px (paso 2.2).
  - Conteo de `/whatsapp` y `/llamar` en Web Analytics (D-110).
  - PageSpeed Insights (informativo).
- Revisión final de textos con el usuario.
- Restos menores: volver a ejecutar `/gentle-sdd-init`, pendiente desde el paso 0.2.

**Ya comprobado el 2026-12-02 (sin acción):**
- `www` redirige con 301 al raíz.
- `pages.dev` devuelve `x-robots-tag: noindex`.
- La baliza `cloudflareinsights` está en el HTML (paso 0.4).
- El raíz no envía `Set-Cookie`.
- Ninguna página publicada contiene «Pendiente» (falso positivo en la primera revisión: las páginas legales daban 404; confirmado tras el nuevo despliegue).
- `protect-main` está en vigor (D-54).

**Depende de.** 4.1.

**Notas:**
- 2026-12-02 · `.env.local` relleno con las diez `SITE_*` (confirmado por el usuario; el agente no lee ese archivo). Quedan las variables en Cloudflare (Production con `SITE_REQUIRE_REAL_DATA=1` y Preview sin la bandera).
- 2026-12-02 · **Producción desactualizada: resuelto.**
  - Causa: el build de Production de 6ff8fbc falló con `D-23: incomplete variable group, missing: SITE_OWNER_NAME`, y Cloudflare mantuvo el despliegue anterior, de la fase 2. La comprobación de D-23 funcionó como estaba diseñada.
  - Un **Retry deployment** volvió a fallar con el mismo error. Tras corregir la variable, un despliegue nuevo de `main` salió en verde.
- Comprobado tras el nuevo despliegue, con `curl` sobre el raíz:
  - Ya no devuelve `x-robots-tag` y `pages.dev` sí devuelve `noindex`; `www` redirige con 301.
  - Título completo, 24 metadatos, canonical al raíz y baliza `cloudflareinsights`.
  - `og:image` responde 200 (`image/png`).
  - `/aviso-legal`, `/politica-privacidad`, `/whatsapp`, `/llamar`, `/sitemap.xml` y `/robots.txt` responden 200, sin «Pendiente» ni datos provisionales. `/llamar` enlaza el número real.
- 2026-12-02 · **Revisión de pendientes con el usuario (segunda sesión):**
  - Producción sigue al día (nueva comprobación con `curl`: título, 25 metadatos, `og:image` 200, sin `x-robots-tag` ni `Set-Cookie` en el raíz). La aparición de «pendiente» en `/politica-privacidad` es un falso positivo: forma parte de la palabra «independiente».
  - Variables de **Preview**: resuelto. Las diez `SITE_*` sin la bandera; tras un **Retry deployment**, la vista previa de `feature-4-launch` no muestra «[Pendiente:» y `/llamar` enlaza el número real.
  - Hecho por el usuario: vista previa de la tarjeta en WhatsApp, revisión legal, consulta a la gestoría, iconos de 22 px y revisión final de textos.
  - Lista de móvil real: 9 de 10 filas correctas en iOS Safari y Android Chrome.
  - Web Analytics (D-110): en **Page views**, `/whatsapp` registra 2 vistas y `/llamar` 1, todas desde iOS. No aparece ninguna vista desde Android: falta repetir la prueba en Android Chrome para cerrar la fila.
  - «Cookies y medición»: el texto publicado ya describe Web Analytics activo.
  - `/gentle-sdd-init`: descartado por el usuario. El contexto SDD ya se refrescó el 2026-11-27 y no quedan ciclos que lo necesiten.
  - Registro del Marco de Privacidad de Datos (dataprivacyframework.gov/list, consultado con un navegador sin interfaz): resuelto.
    - Cloudflare, Inc. figura como activo en el marco UE-EE. UU., en el de Suiza-EE. UU. y en la extensión del Reino Unido.
    - Meta Platforms, Inc. (WhatsApp) figura como activo en el marco UE-EE. UU. y en el de Suiza-EE. UU. Coincide con lo que afirma la política de privacidad.
  - FAQ de WhatsApp «Cómo usar la función de clic para chatear»: resuelto. Indica `https://wa.me/<número>`, con el número internacional completo y sin ceros, paréntesis ni guiones, que es el formato que genera `src/lib/contact-links.ts` (D-27).
  - Sin cerrar:
    - PageSpeed Insights: la API sin clave sigue con la cuota diaria agotada. Queda ejecutarlo desde pagespeed.web.dev.
    - Android Chrome en Web Analytics: el usuario no tiene un Android a mano y eligió una emulación con Playwright (perfil Pixel 7) sobre la web publicada. Está pendiente porque, desde la conexión del equipo, la web no carga por un bloqueo de LaLiga (ver abajo). La emulación solo cierra el recuento, no la prueba en un dispositivo real.
  - **Riesgo nuevo: bloqueos de LaLiga (D-141).** El 2026-12-02, a partir de las 18:47 (hora peninsular), DIGI, MásMóvil, Orange y Vodafone bloquearon las dos IP de Cloudflare que sirven el sitio, según hayahora.futbol. Movistar también lo hace en los fines de semana de partido. Tras comparar alternativas (Netlify Free, BunnyCDN y otras), el usuario decidió seguir en Cloudflare y asumir el riesgo.
- 2026-12-02 · **Paso cerrado por el usuario.** Quedan anotados como no cruciales, sin bloquear el lanzamiento:
  - Android Chrome en Web Analytics: falta la emulación con Playwright (Pixel 7), que no se pudo hacer porque la web estaba bloqueada desde la conexión del equipo durante los partidos (D-141). iOS ya está confirmado.
  - PageSpeed Insights sobre la URL publicada (informativo): la API sin clave tenía la cuota diaria agotada.
  - La fila del relevo del botón fijo (D-135) en la lista de móvil real se prueba después del despliegue, en el paso 4.3.
- 2026-12-02 · **Cambio SDD `launch-readiness` (relevo del botón fijo, D-135 a D-139).** Nace de la nota del usuario en la lista de móvil real: el «Escríbeme por WhatsApp» repetido queda raro. En móvil y tablet (< 1024 px) el botón fijo se oculta mientras un botón de WhatsApp de las tarjetas (Hero o CTA final) está en pantalla (al menos la mitad por encima del borde superior del botón fijo) y vuelve en cualquier otro caso. Una isla de cliente mínima (`src/components/dock/`) lo gobierna; sin JavaScript se ve siempre por debajo de 1024 px (`<noscript>`).
  - Puertas locales: `pnpm lint`, `pnpm typecheck`, `pnpm test` (475 tests, antes 444), `pnpm build` y `pnpm test:e2e` (247 pasados y 87 omitidos entre los proyectos móvil y escritorio, antes 195 pasados, 54 omitidos y 17 fallidos por el cambio de comportamiento) en verde.
  - Pendiente del usuario: la fila nueva de `docs/real-device-checklist.md` (iOS Safari y Android Chrome), que cubre lo que la emulación no reproduce: la barra de direcciones que se encoge, el giro real y el destello al recargar.

**Prompt de arranque.**

```text
Paso 4.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: cerrar los pendientes previos al lanzamiento, empezando por el despliegue de producción desactualizado.
Comprueba el sitio publicado, marca lo resuelto y pregunta antes de decidir cualquier cosa abierta.
Si algún pendiente exige código, abre /gentle-sdd-new launch-readiness.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 4.3 · Lanzamiento

**Objetivo.** Publicar en producción y empezar a compartir la URL.

**Cambio SDD.** Ninguno: publicación y comprobaciones.

**Entregables.**
- Merge a `main` y despliegue en producción en `ignaciojimenezramirez.com`.
- Comprobación de que Web Analytics registra visitas y contactos.
- Revisar D-19 (oferta a cambio de testimonio) y D-23 (alta de autónomo antes de facturar).
- Pendientes no bloqueantes del paso 4.2:
  - Fila del relevo del botón fijo (D-135) en `docs/real-device-checklist.md`, en iOS Safari y Android Chrome.
  - Visitas desde Android Chrome en Web Analytics (D-110), aplazadas por los bloqueos de LaLiga (D-141).
  - PageSpeed Insights sobre la URL publicada desde pagespeed.web.dev (informativo).

**Depende de.** 4.2.

**Notas:**
- 2026-12-02 · **Fusión y despliegue.** El PR #6 (`feature-4-launch`, 21 commits) estaba en verde (`checks`, `e2e` y la vista previa de Cloudflare Pages) y sin conflictos. El usuario lo fusionó desde GitHub a las 20:51 (hora peninsular); el commit de fusión en `main` es cfb9053. Con cfb9053, `checks`, `e2e` y el build de Production de Cloudflare Pages terminaron en verde (el usuario lo confirmó en el panel y coincide con el check de GitHub).
- 2026-12-02 · **Bloqueo de LaLiga durante el lanzamiento (D-141).** Desde las 18:47 (hora peninsular), las dos IP del sitio (`188.114.96.5` y `188.114.97.5`) estaban bloqueadas en DIGI, MásMóvil, Orange y Vodafone, según `hayahora.futbol/estado/data.json`; en Movistar no. Desde la conexión del equipo, el dominio y `pages.dev` daban tiempo de espera agotado, mientras Google y GitHub respondían. Las comprobaciones desde España se aplazaron hasta que se levantara el bloqueo.
- 2026-12-02 · **PageSpeed Insights (informativo): resuelto.** La API sin clave seguía con la cuota diaria agotada (429); se ejecutó desde pagespeed.web.dev, que analiza desde los servidores de Google y no le afecta el bloqueo. Lighthouse 13.6.0, a las 20:56:
  - Móvil (Moto G Power emulado, 4G lenta): Rendimiento, Accesibilidad, Prácticas recomendadas y SEO = 100. FCP 0,9 s, LCP 0,9 s, TBT 10 ms, CLS 0 y SI 2,4 s.
  - Ordenador: las cuatro categorías = 100. FCP 0,2 s, LCP 0,2 s, TBT 40 ms, CLS 0 y SI 0,4 s.
  - Sin datos de usuarios reales (CrUX), como es lógico en un sitio recién publicado.
- 2026-12-02 · **D-19 y D-23: tomadas.** D-19: el usuario acepta la recomendación (precio reducido a los primeros 1–2 clientes a cambio de testimonio, acordado en privado). D-23: la parte web ya estaba cerrada en el 4.2; el usuario no se da de alta como autónomo ni emite facturas ni contratos al principio. Los textos legales ya son coherentes con eso y no cambian.
- 2026-12-02 · **Pausa por el bloqueo.** El usuario apaga el equipo hasta que se levante. Faltan, con el sitio accesible desde España (comprobar antes `hayahora.futbol/estado/data.json` para `188.114.96.5` y `188.114.97.5`):
  - Repaso del sitio publicado con `curl`: las rutas (`/`, legales, `/whatsapp`, `/llamar`, `sitemap.xml`, `robots.txt`, `og:image`), sin `x-robots-tag` ni `Set-Cookie` en el raíz, la baliza y el botón fijo nuevo (D-135) en el HTML.
  - Emulación de Android Chrome con Playwright (Pixel 7) para el recuento de Web Analytics (D-110) y la fila 16 de `docs/real-device-checklist.md`.
  - La fila D-135 de `docs/real-device-checklist.md` en el móvil del usuario.
  - Empezar a compartir la URL y marcar el paso como hecho.
- 2026-12-02 (23:57) · **Comprobado tras el bloqueo.** MásMóvil, Orange y Vodafone (parcialmente) ya no bloqueaban; DIGI seguía. Desde la conexión del equipo, con `curl`:
  - `/`, `/aviso-legal`, `/politica-privacidad`, `/whatsapp`, `/llamar`, `/sitemap.xml` y `/robots.txt` responden 200, sin «[Pendiente:».
  - El raíz no envía `x-robots-tag`, `Set-Cookie` ni HSTS; `pages.dev` sí envía `noindex`; `www` redirige con 301.
  - Título completo, baliza `cloudflareinsights`, `og:image` 200 (`image/png`) y el relevo del botón fijo en el HTML (`data-dock-handoff`, `data-dock-state="pending"`).
- 2026-12-02 · **Android en Web Analytics (emulación).** Playwright con el perfil Pixel 7 sobre producción: portada, `/whatsapp` y `/llamar`, con 3 balizas enviadas. La misma emulación confirma D-135: botón fijo oculto con el botón de la tarjeta en pantalla y visible al salir. **Corrección (2026-12-03):** el panel no muestra Android. Las 3 vistas emuladas figuran como Linux de escritorio (Chrome 158): Playwright cambia el agente de usuario, pero el navegador sigue siendo un Chromium de escritorio. Además, `/whatsapp` y `/llamar` no sumaron vistas (siguen en 2 y 1, las de iOS del paso 4.2); en `/whatsapp` la navegación salió a los 1,2 s, antes de la redirección de 1,5 s. La emulación no sirve para esta fila.
- 2026-12-03 · **Fila D-135 en iOS.** El usuario la vio fallar en un primer momento porque la página no se había recargado desde la versión anterior; tras recargar, el relevo funciona.
- 2026-12-03 · **Cambio SDD `hero-contact-row` (D-142).** Nace de la nota del usuario en el iPhone con el texto ampliado: el número de teléfono y «Llamar ahora» salían en dos líneas y «TELÉFONO» quedaba pegado al botón de WhatsApp. Medido en producción con Playwright: también fallaba a 320 px con el texto al 100 % y el hueco era de 0 a 7 px.
  - Decisiones del usuario: la fila baja solo si no cabe, margen fijo de 16 px y enlace alineado a la izquierda al bajar. Plan B aprobado (`px-5`), que no hizo falta.
  - Dos commits: 42c4847 (`fix(hero)`) y 3f8844a (`test(hero)`), unas 240 líneas.
  - Puertas: `pnpm lint`, `pnpm typecheck`, `pnpm test` (479, antes 475) y `pnpm test:e2e` (259 pasados y 99 omitidos, antes 247 y 87; el spec nuevo solo corre en móvil) en verde. Verify: PASS WITH WARNINGS, 0 CRITICAL.
  - Avisos de verify: los tests unitarios se llaman HS-8.a–d (convención de `Hero.test.tsx`) y la especificación usa HC-*, con cobertura completa; la evidencia RED → GREEN está en prosa en Engram.
  - Pendiente del usuario: comprobar en el iPhone, con el texto ampliado, que el número y «Llamar ahora» ya no se parten (tras el despliegue).
- 2026-12-03 · **Despliegue del cambio.** El usuario fusionó el PR #7 (`feature-4-launch-closeout`) en `main` (3fa2994); `checks`, `e2e` y el build de Production de Cloudflare Pages en verde. Medido en producción con Playwright (anchos 320, 360, 390 y 412 px por texto al 100, 115 y 130 %): el número en una línea en las 12 combinaciones, «Llamar ahora» sin partirse (44, 51 y 57 px de alto) y 16, 18 y 21 px entre el botón de WhatsApp y la etiqueta (antes 0 a 7 px). El usuario lo confirmó en el iPhone con el texto ampliado.
- 2026-12-03 · **Paso cerrado por el usuario.** La web queda publicada y lista para compartir la URL. Queda como pendiente no bloqueante:
  - Android Chrome en Web Analytics (D-110, fila 16 de `docs/real-device-checklist.md`) y la fila D-135 en Android: solo se pueden confirmar con un Android real. El recuento de `/whatsapp` y `/llamar` ya está demostrado en iOS.

**Prompt de arranque.**

```text
Paso 4.3 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: fusionar feature-4-launch en main, confirmar el despliegue de producción en ignaciojimenezramirez.com y empezar a compartir la URL.
Comprueba el sitio publicado y los pendientes no bloqueantes del paso 4.2 (fila D-135 de la lista de móvil real, Android en Web Analytics y PageSpeed Insights), y revisa D-19 y D-23.
No hagas push ni fusiones sin mi permiso. Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

# Fase 5 — Renovación visual

Rama: `feature-5-visual-refresh`. Al terminar esta fase la web transmite un servicio de nivel alto: paleta renovada y movimiento cuidado, sin perder el concepto de «La tarjeta de visita» (D-20) ni el rendimiento del lanzamiento.

Alcance elegido por el usuario el 2026-12-22: **evolucionar**, no rediseñar. Se mantiene el concepto de la tarjeta, la tipografía y la estructura de las ocho secciones; cambian el color principal (el verde), la paleta que lo acompaña y se añaden movimiento y microinteracciones. Las skills ya instaladas bastan (`impeccable`, `emil-design-eng`, `apple-design`, `find-animation-opportunities`, `animate`, `review-animations`, `mobile-native`); no se instalan skills de terceros.

## [x] 5.1 · Paleta evolucionada

**Objetivo.** Sustituir el verde principal por un acento que transmita más nivel y ajustar la paleta que lo rodea, manteniendo la tarjeta de cartulina sobre la mesa.

**Cambio SDD.** `palette-refresh`

**Entregables.**
- Dos o tres alternativas de paleta presentadas con `impeccable` sobre la página real (capturas a 412 px y 1280 px); el usuario elige.
- Decisión nueva que sustituye la parte de color de D-20 (y, si cambia la mesa, D-61 `themeColor`).
- `DESIGN.md`, tokens de `src/app/globals.css` y parejas del test de contraste (D-63) actualizados; contraste AA en verde.
- Activos de marca regenerados si usan el color (`assets/brand/og-card.svg`, `src/app/icon.svg`, `pnpm assets:brand`; D-115, D-116) y monograma (D-58).

**Depende de.** Fase 4.

**Notas:**
- Cambio SDD `palette-refresh`, rama `feature-5-visual-refresh`, PR único. Paleta «azul tinta» elegida por el usuario; decisión D-143 (sustituye solo el color de D-20) con notas de color en D-58, D-61, D-63, D-64, D-114 y D-132.
- Tokens `green*` renombrados a `accent`, `accent-deep` y `on-accent`; `desk` pasa a `#212833` y `themeColor` a `#212833`. 15 parejas de contraste AA (se añade `ink` sobre `focus-on-desk` por la selección de texto, que ahora usa `focus-on-desk` con texto `ink`).
- Nuevo guardián `SM-4.6` en `tests/architecture/brand-assets.contract.test.ts`: los colores hex de `icon.svg`, `og-card.svg` y `DESK` deben pertenecer a la paleta leída de `globals.css`. Los rasters no se inspeccionan: se regeneran con `pnpm assets:brand` en el mismo cambio y se revisan a ojo (`opengraph-image.png`, `apple-icon.png`, `favicon.ico` en azul, sin verde).
- `DESIGN.md`, `.impeccable/design.json` (edición en el sitio, rampas OKLCH recalculadas), la ficha `.impeccable/surfaces/src-app-page-tsx.md` y `docs/ARCHITECTURE.md` actualizados. `docs/design/reference.html` queda intacto (D-56).
- Cerrado el 2026-12-22: verificación PASS WITH WARNINGS, sin críticos; PR pendiente de abrir con permiso del usuario.

**Prompt de arranque.**

```text
Paso 5.1 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: evolucionar la paleta. El verde principal (#1f5a46) no me convence; quiero un acento que transmita un servicio de nivel alto, manteniendo el concepto de «La tarjeta de visita» (D-20).
Usa la skill impeccable para presentarme dos o tres alternativas sobre la página real (412 px y 1280 px) antes de proponer el cambio SDD palette-refresh.
Mantén el contraste AA (D-63) y regenera los activos de marca si usan el color.
No hagas push ni fusiones sin mi permiso. Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 5.2 · Movimiento y microinteracciones

**Objetivo.** Añadir movimiento que haga la experiencia más cuidada y memorable: entrada de la tarjeta, aparición de secciones al hacer scroll, respuesta al pulsar y al pasar el ratón, sin distraer del contacto.

**Cambio SDD.** `motion-polish`

**Entregables.**
- Inventario de oportunidades con `find-animation-opportunities` y propuesta con valores exactos; el usuario elige cuáles entran.
- Implementación con CSS primero y JavaScript mínimo solo donde haga falta (sin librerías de animación salvo aprobación expresa), respetando los vetos de los tests de higiene (D-136).
- `prefers-reduced-motion` respetado en todas las animaciones, con test.
- Sin regresión de rendimiento: Lighthouse móvil y escritorio sin bajar de los umbrales de 4.1, CLS 0 (`pnpm lighthouse`).
- Revisión final con `review-animations` y comprobación en el móvil real.

**Depende de.** 5.1.

**Notas:** 2026-12-22 · Cambio SDD `motion-polish` aplicado con Strict TDD en `feature-5-visual-refresh`. Cerrado el 2026-12-22: verificación PASS WITH WARNINGS (sin críticos), revisión con `review-animations` aprobada y comprobación en el móvil real hecha; ciclo SDD archivado. Queda pendiente en `docs/real-device-checklist.md` la fila de movimiento reducido (en el iPhone no llegó a activarse), que bloquea el lanzamiento y no el merge (D-133). PR pendiente de abrir con permiso del usuario. La revisión con `review-animations` aprueba el movimiento; su único ajuste (relleno `backwards` en las entradas del Hero) está aplicado (D-149). D-144 a D-150 tomadas. Prueba en móvil real sobre la vista previa de la rama: todo correcto salvo que el botón fijo «aparecía de golpe». Se atribuyó primero al modo reducido y tres ajustes allí no cambiaron nada; una página de diagnóstico temporal (rama `diag-dock-fade`, no se fusiona) mostró que en el iPhone `prefers-reduced-motion` no estaba activo y que el golpe era la curva del relevo normal (200 ms con `ease-out-expo`, ~0,83 de opacidad a 60 ms). Corregido a 350 ms con `ease-out` en ambos modos, sin desplazamiento con movimiento reducido (D-150). Comprobado en el iPhone: el usuario lo da por bueno. Observación: `a11y.spec.ts` sobre `/whatsapp` falla de forma intermitente con muchos workers en paralelo (contexto destruido por la redirección); pasa en serie y ocurre igual sin este cambio. Lighthouse móvil (mediana de 3): antes LCP 785 ms, rendimiento 1, CLS 0, accesibilidad 1; después LCP 773 ms, rendimiento 0,99, CLS 0, accesibilidad 1; no hizo falta la variante solo de desplazamiento.
- Desviación 1: el e2e pedía opacidad >= 0,99 en la tarjeta final al ocultarse el botón fijo; en el Pixel 7 se mide ~0,83 (0,92 con el botón entero a la vista, 1 unos 40 px después). Resuelta por decisión del usuario: el rango del giro pasa a `entry 10% cover 20%`, la tarjeta queda a opacidad 1 en ambos puntos y los suelos del e2e suben a 0,95 y 0,99 (D-148).
- Desviación 2: `reducedMotion: 'reduce'` por defecto hizo intermitentes `hero-contact-row` y `viewports` (HO-2b.a) porque el recorte global deja las transiciones en 0,01 ms; se añadió `settleAnimations` en `tests/e2e/support/motion.ts`.
- Desviación 3: `Button` y su test viven en `src/components/atoms/`.
- Entorno: el puerto 4173 estaba ocupado por un `serve` ajeno; Lighthouse se ejecutó con una copia temporal del script en el puerto 4174 (no versionada, ya borrada).

**Prompt de arranque.**

```text
Paso 5.2 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: añadir movimiento y microinteracciones de calidad a la landing (con la paleta del paso 5.1).
Usa find-animation-opportunities para proponerme qué animar, con valores exactos, antes de proponer el cambio SDD motion-polish. Después implementa con animate y emil-design-eng y revisa con review-animations.
CSS primero; ninguna librería de animación sin mi aprobación. Respeta prefers-reduced-motion, los vetos de higiene (D-136) y los umbrales de Lighthouse del paso 4.1 (CLS 0).
No hagas push ni fusiones sin mi permiso. Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## [x] 5.3 · Botones flotantes de contacto

**Objetivo.** Sustituir la barra fija «Escríbeme por WhatsApp» de móvil por dos botones redondos a la derecha, solo con icono: WhatsApp (abajo, con su color) y llamada (encima). Se recupera pantalla de lectura, mejora el aspecto y la llamada pasa a estar siempre a mano, manteniendo la jerarquía de D-11 (WhatsApp principal, llamada secundaria).

**Cambio SDD.** `floating-contact-buttons`

**Entregables.**
- Propuesta visual con `impeccable` sobre la página real (412 px y horizontal) antes de proponer el cambio; el usuario elige tamaño, separación, color del botón de llamada y sombra.
- Decisiones nuevas: botones flotantes (sustituyen la forma del botón fijo de D-135), verde de WhatsApp fuera de la paleta (excepción a D-143) y hueco inferior (revisa D-73, `--dock-clearance`).
- Relevo (D-135) extendido a los dos botones: decidir si se ocultan juntos o cada uno con su botón de la tarjeta; fundido de D-150 conservado.
- Accesibilidad: nombre accesible en cada botón, área táctil de al menos 48 px, foco visible, zona segura y botones ocultos fuera del orden de tabulación; contraste de los iconos (D-63).
- Medición: los enlaces siguen pasando por `/whatsapp` y `/llamar` (D-110).
- Tests unitarios y e2e actualizados; Lighthouse sin bajar de los umbrales de 4.1, CLS 0; filas nuevas en `docs/real-device-checklist.md`.

**Depende de.** 5.2.

**Notas:**
- Propuesto por el usuario el 2026-12-22 tras cerrar el paso 5.2: la barra fija ocupa mucho y se ve poco estética.
- 2026-12-22 · Cambio SDD `floating-contact-buttons` aplicado con Strict TDD en `feature-5-visual-refresh` (D-151 a D-157). La barra de ancho completo pasa a dos botones redondos de 56 px solo con icono (llamada arriba, WhatsApp debajo, 12 px entre ellos, 16 px más el área segura a la derecha y abajo); el relevo, `inert`, `noscript` y el fundido de D-150 se mantienen y ambos se ocultan juntos. Elecciones del usuario: tamaño, separación, sombra `desk`, botón de llamada en cartulina con tinta y verde de WhatsApp `#1daa61` (3,01:1; el oficial `#25D366` da 1,98:1). Corrección del hueco inferior: se eligieron 88 px y la prueba VM-3 detectó en horizontal el enlace del pie bajo el botón de llamada; el usuario decidió 140 px (D-153). Suite: 537 tests unitarios y 279 e2e en verde. Lighthouse móvil sobre `/` (3 ejecuciones, mediana): una primera medición en el puerto 4174 con la máquina muy cargada dio rendimiento 0,92; repetida con el puerto nuevo (4180, D-156) y la máquina en reposo: rendimiento 0,96 (ejecuciones 0,96, 0,95 y 0,98), LCP 783 ms, CLS 0, accesibilidad, buenas prácticas y SEO 1. Cumple los umbrales del paso 4.1. Las e2e se repitieron en el puerto 4180: 278 pasan y solo falla la intermitente de axe sobre `/whatsapp`, que pasa en serie (12/12). Fallo conocido y ajeno al cambio: axe sobre `/whatsapp` falla de forma intermitente por una carrera con la redirección. La tarea 4.1 y la comprobación en móvil real siguen abiertas. PR pendiente de abrir con permiso del usuario.
- 2026-12-22 · Prueba en el iPhone sobre la vista previa de la rama: el relevo fallaba (botones visibles al cargar sobre la tarjeta del Hero, ocultos tras el scroll y tarde con la tarjeta final). Corregido con D-157: se ocultan mientras cualquier parte de una tarjeta está en pantalla; se quita la medición del alto de la pila. Repetida en el iPhone el 2026-12-22: correcta.
- 2026-12-22 · Cerrado: verificación SDD PASS WITH WARNINGS (sin críticos), prueba en el iPhone correcta (columna iOS Safari de `docs/real-device-checklist.md`; la columna de Android Chrome queda pendiente, bloquea el lanzamiento y no el merge, D-133) y ciclo SDD archivado. PR pendiente de abrir con permiso del usuario.

**Prompt de arranque.**

```text
Paso 5.3 de docs/ROADMAP.md. Lee antes los documentos de «Antes de empezar» de CLAUDE.md.
Objetivo: sustituir el botón fijo de móvil «Escríbeme por WhatsApp» por dos botones redondos a la derecha, solo con icono: WhatsApp abajo con su color y llamada encima.
Usa impeccable para presentarme la propuesta sobre la página real (412 px y horizontal) antes de proponer el cambio SDD floating-contact-buttons.
Revisa D-11, D-73, D-135, D-143 y D-150; mantén el relevo con las tarjetas, la medición por /whatsapp y /llamar, la accesibilidad (48 px, nombre accesible, zona segura) y los umbrales de Lighthouse del paso 4.1 (CLS 0).
No hagas push ni fusiones sin mi permiso. Pregunta antes de decidir cualquier cosa abierta.
Al terminar, actualiza los documentos según el registro obligatorio de CLAUDE.md.
```

---

## Candidatas

Lista sin orden. Se priorizan más adelante.

- [ ] **Testimonios y casos de estudio.** Cuando haya primeros clientes (D-19).
- [ ] **Correo con el dominio.** Registros DNS en Cloudflare (D-06).

---

# Registro de desviaciones

| Fecha | Paso | Qué cambió | Por qué |
|---|---|---|---|
| 2026-11-27 | 0.2 | No se crean las carpetas vacías de `docs/ARCHITECTURE.md` (`src/components/{atoms,molecules,sections}`, `src/content`, `src/config`, `src/lib`, `public/`) ni se añade ningún `.gitkeep`; solo existen `src/app/` y `tests/e2e/` | Evitar archivos de relleno que luego haya que borrar; el mapa de ARCHITECTURE sigue siendo el contrato y cada carpeta se crea al usarse por primera vez (D-42) |
| 2026-11-27 | 0.2 | Tras cerrar el paso, las versiones de las herramientas se realinean con las de Worth4Team: Node 24 → 22, pnpm 12.23.0 → 11.25.0, TypeScript 6.0.3 → 5.9.3, ESLint 10.15.0 → 9.39.5, jsdom 31.0.1 → 30.1.3, `@testing-library/jest-dom` 8.0.0 → 7.0.1, `@types/node` 24.19.4 → 22.20.5, Vitest 5.1.2 → 5.1.1 y Vite 8.4.0 → 8.3.8 | Alineado con las versiones probadas en Worth4Team (D-33, D-34, D-35, D-37, D-38) |
| 2026-11-27 | 0.3 | Las decisiones D-44 a D-47 van en una subsección propia «Integración continua (paso 0.3)» de `docs/DECISIONS.md` en lugar de «Método y stack». El paso no se marca `[x]` hasta una ejecución verde en GitHub | Coherencia con la subsección del paso 0.2; la verificación remota necesita un push que el usuario debe aprobar |
| 2026-11-30 | 0.4 | `public/_redirects` no se crea y desaparece del mapa de `public/`: la redirección de `www` al raíz es una regla de Cloudflare, no un archivo del repositorio. El paso queda sin marcar hasta verificar el procedimiento manual | `_redirects` no cubre redirecciones entre dominios con garantías (D-50); la verificación remota depende de acciones del usuario en los paneles |
| 2026-11-30 | 0.4 | El cierre del paso 0.4 se entrega en un PR aparte, pequeño, desde la rama `feature-0-cloudflare-closeout`: `main` estaba vacía y la producción de Cloudflare construye desde `main`, así que el PR #1 de la fase 0 se fusionó antes del traspaso del dominio | El traspaso necesitaba un primer build de producción verde en `main`; el cierre documental solo se puede escribir tras verificar el procedimiento manual |
| 2026-11-30 | 1.1 | Además de la dirección, el paso entrega `PRODUCT.md`, `DESIGN.md`, `.impeccable/` y una maqueta completa en `docs/design/reference.html`; el prompt de arranque del paso 1.2 apunta a esos archivos | La skill `impeccable` exige `PRODUCT.md` antes de diseñar y `DESIGN.md` al cerrar; el usuario eligió una referencia de página completa (D-56, D-57) |
| 2026-11-30 | 0.4 | El repositorio pasa a ser PÚBLICO. El usuario aceptó que los commits muestren los metadatos de autor, incluido su correo personal | Los rulesets de GitHub no se aplican en repositorios privados del plan gratuito, y `protect-main` debe estar en vigor (D-54) |
| 2026-11-30 | 1.2 | Se añade el átomo `Monogram`, que no figuraba en los entregables (botón, enlace, título e icono) | El usuario confirmó el monograma «IJ» (D-58) y la tarjeta de la fase 2 lo necesita; es una pieza tipográfica, no un logo |
| 2026-11-30 | 1.2 | El peso 600 se elimina del sistema y un test vigila que no se use; los pesos son 400, 500, 700 y 800 | `DESIGN.md` solo contempla esos cuatro y la fuente variable no exige lista de pesos (D-60) |
| 2026-11-30 | 1.2 | `--green-tint` de la referencia no se declara | `DESIGN.md` es la fuente de verdad y no incluye ese tono (D-65) |
| 2026-11-30 | 1.2 | Los puntos de ruptura se declaran en `rem` (`47.5rem` y `64rem`) en lugar de `760px` y `1024px`; el aire entre secciones pasa a 128px desde `wide`, no desde `desktop` | Se reinician los puntos de ruptura de Tailwind para no mezclar unidades, y `DESIGN.md` fija los 128px desde 760px (D-59) |
| 2026-11-30 | 1.2 | El cambio se entrega en un único PR con `size:exception` en lugar de PR encadenados | El usuario lo aprobó: las unidades dependen unas de otras y se revisan mejor juntas (D-62, D-63) |
| 2026-12-01 | 2.1 | El paso se entrega en un único PR con `size:exception`: unas 999 líneas de código y tests (sin el lockfile) frente al presupuesto de 800 | El usuario lo aprobó; las unidades dependen unas de otras (D-72) |
| 2026-12-01 | 2.1 | El despachador nativo de gentle-ai se omite por decisión del usuario; el ciclo SDD se ejecuta sin él, con los artefactos en Engram y sin carpeta `openspec/` | Decisión del usuario; el método sigue siendo el de D-01 |
| 2026-12-01 | 2.1 | El botón fijo está siempre visible por debajo de 1024 px y es solo el botón, sin el relevo con la tarjeta que describía D-20 | Cero JavaScript y sin `IntersectionObserver`; enmienda de D-20 |
| 2026-12-01 | 2.1 | `Button` y `Link` aceptan `allowReferrer` y el CTA de WhatsApp envía `rel="noopener"` sin `noreferrer`, lo que enmienda UA-1 y UA-2 del paso 1.2 | `/whatsapp` necesita el origen de la visita para contarla (D-66) |
| 2026-12-01 | 2.1 | Se añade la dependencia de desarrollo `@testing-library/user-event` 14.6.7, que el paso 1.2 no tenía | Comprobar el orden de Tab del Hero (D-71) |
| 2026-12-01 | 2.1 | El `padding-bottom` del `body`, aplazado en D-65, se introduce aquí, y el test DT-7.a acota la prohibición de `padding-bottom` a ese bloque | Lo necesita el botón fijo (D-73) |
| 2026-12-01 | 2.1 | El número es provisional (`+34 600 000 000`, `isPlaceholder: true`) hasta que el usuario facilite el real | Permite construir y probar el paso; sustituirlo antes de 3.3 (D-22) |
| 2026-12-01 | 2.2 | Cada servicio lleva un icono decorativo (navegador y bucle), lo que se aparta de «filetes, no cajas» de la referencia | Decisión del usuario (Q6); los iconos van dibujados para el proyecto y sin título (D-77) |
| 2026-12-01 | 2.2 | Los archivos se llaman `Problem.tsx` y `Services.tsx`, no `ProblemSection.tsx` y `ServicesSection.tsx` como decían la propuesta y la especificación | Coincide con el mapa de `ARCHITECTURE.md` y con `Hero.tsx` (D-80) |
| 2026-12-01 | 2.2 | El test de la página mantiene la comprobación ordenada de los `href` (`/llamar`, `/whatsapp`, `/whatsapp`) del paso 2.1 en lugar de exigir el orden del DOM que citaba HP-3.a | El test existente ya ordena la lista; el conjunto de enlaces no cambia |
| 2026-12-01 | 2.2 | Los requisitos HP-* (composición de la página) no tienen especificación principal propia | Hay que crear o fusionar una capacidad `home-page` al archivar el cambio |
| 2026-12-01 | 2.3 | Worth4Team no aparece en la sección Proyectos; el esquema de títulos queda en 12 (h1, h2, h2, h3, h3, h2, h3 ×3, h2, h3 ×2) y no en los 13 de la especificación | Decisión del usuario: la aplicación no está terminada y no tiene pantalla de ronda. Se vuelve a añadir al terminarla (D-85); matiza D-13 |
| 2026-12-01 | 2.3 | No se crean `ProcessStep` ni `ProjectCard` en `molecules/`, aunque el mapa de `ARCHITECTURE.md` los citaba | Un solo uso; D-80 y D-42 (D-81) |
| 2026-12-01 | 2.3 | Los textos alternativos incluyen la palabra «precio» y el test de alts solo prohíbe importes y monedas | Los alts aprobados describen la captura y no muestran ninguna cifra (D-86, D-12) |
| 2026-12-01 | 2.3 | El cambio supera el presupuesto de 800 líneas de revisión (`size:exception`) | Aceptado por el usuario; cinco commits pequeños en un solo PR (D-87) |
| 2026-12-01 | 2.4 | El retrato es una foto de estudio sobre fondo gris, no el retrato natural con luz de día que describía D-21 | El usuario aportó esa foto como su retrato; se recortó al centro a 4:5 (D-90) |
| 2026-12-01 | 2.4 | `Footer.tsx` vive en `components/sections/`, aunque lo pinta el layout | Coincide con el mapa de `ARCHITECTURE.md` y entra en el test de higiene de las secciones (D-91) |
| 2026-12-01 | 2.4 | `project-images.test.ts` pasa a `images.test.ts` y añade el caso del retrato | Un único archivo de comprobación de imágenes, sin copiar `webpSize` (D-95) |
| 2026-12-01 | 2.4 | En móvil hay dos botones de WhatsApp visibles a la vez al final de la página (CTA final y botón fijo) | Decisión del usuario; sin JavaScript para ocultar el botón fijo (D-93) |
| 2026-12-01 | 2.4 | El pie se pinta en el layout y por eso también aparecerá en `/whatsapp` y `/llamar` cuando existan (paso 3.2) | Decisión del usuario (D-91) |
| 2026-12-01 | 2.4 | El cambio supera el presupuesto de 800 líneas de revisión (`size:exception`) | Aceptado por el usuario; un solo PR de fase (D-95) |
| 2026-12-01 | 3.1 | El paso se entrega en un único PR con `size:exception` (D-106) y ocho commits | El usuario lo aprobó; las unidades se revisan mejor por commit |
| 2026-12-01 | 3.1 | El correo provisional es `pendiente@pendiente.invalid` y no un texto «[Pendiente: …]» | El tipo del correo exige forma de dirección (D-100) |
| 2026-12-01 | 3.1 | El texto no menciona el delegado de protección de datos ni la ausencia de formularios | Un test impide afirmar un formulario o un DPD; basta con no mencionarlos |
| 2026-12-01 | 3.2 | `/llamar` muestra `contact.phone.display` («600 000 000»), no un número internacional «+34 …» como esbozaba la propuesta | Evita añadir un campo a la configuración (D-108) |
| 2026-12-01 | 3.2 | El `meta refresh` del `<noscript>` espera 0 s en lugar de una cuenta atrás | Sin JavaScript no hay baliza que esperar con garantías; la especificación admite cualquier número entero no negativo (D-107) |
| 2026-12-01 | 3.3 | Teléfono y datos del titular salen de variables de entorno de build, no del repositorio (el plan original los fijaba en `src/config`) | El repositorio es público y el usuario no quiere esos datos en git; Cloudflare y `.env.local` los aportan (D-120) |
| 2026-12-01 | 3.3 | La condición de entorno de la guarda se retira, pero las guardas comprueban datos falsos y no los reales; el bloqueo real es la bandera `SITE_REQUIRE_REAL_DATA=1` solo en Production | La CI no lleva secretos (D-47); un test que exigiera datos reales haría inservible `pnpm test` (D-121, D-123) |
| 2026-12-01 | 3.3 | Se añade `og:url` (igual al canonical), que el diseño inicial descartaba | La especificación lo pedía y Next no lo emite solo (D-113) |
| 2026-12-01 | 3.3 | El paso se entrega con `size:exception` de 1.844 líneas añadidas, 1.739 sin documentación (el pronóstico inicial era de 650 a 750) | Aprobada y reconfirmada por el usuario; el cambio de origen de datos añadió dos unidades (D-125) |
| 2026-12-01 | 3.3 | El `noindex` global del paso 0.4 queda superado: solo el alias `pages.dev` lo conserva | Ejecuta D-49 (D-119) |
| 2026-12-02 | 4.1 | El paso se entrega con `size:exception`: 828 líneas escritas frente al presupuesto de 800 (sin el lockfile) | El usuario lo aprobó. El script de Lighthouse y sus tests ocuparon unas 300 líneas frente a las 180 previstas (D-134) |
| 2026-12-02 | 4.1 | Prerrequisito añadido: Node local de 22.17.0 a 22.23.5 | lighthouse 13.6.0 exige Node >= 22.19 (D-127) |
| 2026-12-02 | 4.1 | `tsconfig.json` añade `allowImportingTsExtensions` | El script de Lighthouse importa `./lighthouse-thresholds.ts` y Node con `--experimental-strip-types` exige la extensión |
| 2026-12-02 | 4.1 | El ciclo RED del test de umbrales de Lighthouse no se observó | La instalación lenta dejó `node_modules` a medias; el test se ejecutó después y pasó |
| 2026-12-02 | 4.1 | axe no halló violaciones en la primera pasada; los cambios B1–B4 salen de la revisión previa | La puerta queda como protección permanente |
| 2026-12-02 | 4.2 | Se inserta el paso 4.2 «Cierre de pendientes previos al lanzamiento» y el lanzamiento pasa a 4.3; D-19 se remite al 4.3 y D-23 al 4.2 | Revisión del usuario tras el 4.1: hay pendientes repartidos por varios pasos y el sitio publicado sirve una versión antigua con `noindex` en el raíz |
| 2026-12-02 | 4.2 | El cambio `launch-readiness` se entrega con `size:exception`: un solo PR y unas 1.300 líneas añadidas frente al presupuesto de 800 (previstas 850 a 1.050) | El usuario lo aceptó antes de aplicar. Dos tercios son tests (unitarios y E2E reescritos para los estados de scroll del botón fijo) |
| 2026-12-02 | 4.2 | El ayudante observa el contenedor con `ResizeObserver` en `border-box`, no en la caja de contenido por defecto | El área segura es `padding`: con la caja de contenido un cambio de `padding-bottom` no disparaba el observador y quedaba un `rootMargin` obsoleto (lo detectó el test E2E HO-2b.a) |
| 2026-12-02 | 4.2 | Sin botones que observar o sin `IntersectionObserver`/`ResizeObserver`, el ayudante informa «nada en pantalla» (el botón fijo se ve); la tarea 1.2 decía `onChange(true)` | `true` significa «hay un botón en pantalla» y ocultaría el botón fijo: era una inversión del texto de la tarea, no del diseño («fail-open → visible») |
| 2026-12-02 | 4.2 | El `<noscript>` va dentro del contenedor del botón fijo, no a su lado | Un hermano más dentro de `<main>` rompía el contrato HP-1.a (los hijos de `main`) |
| 2026-12-02 | 4.2 | HO-1.d se comprueba en una ventana corta (390 × 230) y SF-4.a, LV-2.b y LV-2.d miden contra `innerHeight - offsetHeight` del contenedor | Con la página en su final el botón de la CTA final sigue en pantalla en cualquier móvil real, así que el botón fijo está oculto y su zona reservada se mide sin `translate` |
| 2026-12-02 | 4.2 | HO-4.a (carga con ancla) se ejecuta con movimiento reducido | La página tiene `scroll-behavior: smooth`: con ancla el desplazamiento se anima desde arriba y cruza estados «visible» de forma legítima. Con movimiento reducido el salto es instantáneo y se aísla el estado de la hidratación |
| 2026-12-02 | 4.2 | Una ejecución de las cuatro del E2E final falló en axe sobre `/whatsapp` en escritorio, página sin botón fijo | No guarda relación con este cambio: la página redirige tras 1,5 s y la comprobación compite con la navegación. Pasó en las otras tres ejecuciones |
| 2026-12-03 | 4.3 | El paso, previsto sin cambio SDD, abre `hero-contact-row` (D-142) en la rama `feature-4-launch-closeout` y lo entrega en el PR de cierre de la fase | Nota del usuario en el iPhone: el número y «Llamar ahora» se partían y la etiqueta quedaba pegada al botón. El usuario eligió hacerlo dentro del 4.3 |
| 2026-12-03 | 4.3 | Los tests unitarios del cambio se llaman HS-8.a–d y no HC-* como la especificación | Siguen la convención de `Hero.test.tsx`; verify comprobó que todos los escenarios HC tienen cobertura |
| 2026-12-22 | 5 | Se añade la fase 5 «Renovación visual» (pasos 5.1 paleta y 5.2 movimiento) tras el lanzamiento | El usuario ve la web demasiado básica y no le convence el verde; elige evolucionar la dirección D-20 en lugar de rediseñarla |
| 2026-12-22 | 5.1 | La palabra «pizarra» se conserva para la mesa aunque ahora es azulada, y `pnpm assets:brand` se ejecuta en local durante el apply | Decisión del usuario sobre las dos preguntas abiertas del diseño de `palette-refresh`; no cambia el alcance del paso |
| 2026-12-22 | 5.2 | La suite E2E corre por defecto con `reducedMotion: 'reduce'` y el movimiento se prueba en un spec propio (`tests/e2e/motion.spec.ts`); `hero-contact-row` y `viewports` esperan a que terminen las transiciones antes de medir (`tests/e2e/support/motion.ts`) | Las animaciones nuevas competían con los tests que miden geometría y con axe; el recorte global de 0,01 ms dejaba transiciones que hacían intermitentes esas medidas |
| 2026-12-22 | 5.2 | Se cambia `DockHandoff.tsx` (solo sus clases de transición), que el diseño de `motion-polish` dejaba intacto: el relevo del botón fijo pasa a 350 ms con `ease-out` y conserva el fundido con movimiento reducido (D-150) | En el iPhone el relevo de 200 ms con `ease-out-expo` se veía como un golpe; se localizó con una rama de diagnóstico temporal (`diag-dock-fade`, borrada, nunca fusionada) |
| 2026-12-22 | 5.2 | El paso se cierra con la fila de movimiento reducido de `docs/real-device-checklist.md` sin comprobar | Decisión del usuario: en el iPhone no llegó a activarse `prefers-reduced-motion`; bloquea el lanzamiento, no el merge (D-133) |
| 2026-12-22 | 5.3 | El hueco inferior pasa de 88 px (primera elección) a 140 px (`--dock-clearance`, D-153) y se elimina `--dock-scroll-clearance` | La prueba VM-3 en horizontal (915x412) mostró el enlace «Política de privacidad» bajo el botón de llamada; el usuario eligió un único valor |
| 2026-12-22 | 5.3 | Playwright y `pnpm lighthouse` pasan del puerto 4173 al 4180 (D-156) | Un proceso `node` ajeno ocupaba el 4173 y el usuario, en remoto, no podía cerrarlo; fuera de la CI, Playwright reutiliza un servidor activo en su puerto, así que las e2e podían correr contra él |
| 2026-12-22 | 5.3 | El relevo deja de observar el botón de WhatsApp de cada tarjeta y pasa a observar la tarjeta entera (D-157, sustituye a D-139) | En el iPhone los botones salían al cargar sobre la tarjeta del Hero y desaparecían tarde con la final: la regla dependía del alto del contenedor, que incluye el área segura de iOS |
| 2026-12-22 | 5 | La fase 5 se entrega en dos PR en lugar de uno: #9 (pasos 5.1 y 5.2, ya fusionado) y #10 (paso 5.3) | El paso 5.3 se añadió y se hizo después de fusionar #9; la regla de un único PR por fase (CLAUDE.md) no se aplica a esta fase |
