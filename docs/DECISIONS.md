# Decisiones

Registro ligero de las decisiones tomadas y de las que siguen abiertas. Fuente: sesión de planificación del 2026-11-27 con el usuario.

**Cómo añadir una decisión.** Añadir una fila con el siguiente ID (`D-NN`), la decisión, el motivo, el estado y la fecha (AAAA-MM-DD). Si una decisión sustituye a otra, indicarlo en el motivo. Al cerrar una decisión abierta, pasarla a «Tomadas» con su resultado y conservar el ID.

**Estados:** `Tomada` · `Abierta` · `Sustituida`

## Tomadas

### Método y stack

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-01 | Cada paso de código es un ciclo SDD completo (`/gentle-sdd-new`) con Strict TDD y artefactos en Engram (sin carpeta `openspec/`). Ante una ambigüedad de producto se pregunta antes de la propuesta y después del diseño. Una rama por fase (`feature-N-nombre`) con un único PR, commits convencionales sin atribución a IA y sin `push` sin permiso. Ningún secreto en el repositorio | Mismo método que los proyectos anteriores del usuario; trazabilidad y revisión humana | Tomada | 2026-11-27 |
| D-02 | Documentación del proyecto en español (neutro y profesional); código, nombres de archivo y cambios SDD en inglés | Convención del proyecto | Tomada | 2026-11-27 |
| D-03 | Stack: Next.js (App Router) + React + TypeScript estricto + Tailwind; pnpm; Vitest + React Testing Library; Playwright; ESLint | Stack conocido por el usuario y suficiente para una landing | Tomada | 2026-11-27 |
| D-04 | Exportación estática (`output: 'export'`): el build genera HTML, CSS y JS en `out/`, sin servidor en tiempo de ejecución | Una landing no necesita servidor; encaja con un alojamiento estático gratuito | Tomada | 2026-11-27 |

### Herramientas (paso 0.2)

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-33 | Node 22 (LTS): `.nvmrc` con `22`, `engines.node` `>=22 <23` y `@types/node` 22.20.5 | Alineado con las versiones probadas en Worth4Team; se unifican el entorno local, el de CI y los tipos. jsdom 30.1.3 declara `^22.22.2`, pero funciona con el Node 22.17.0 local (pnpm no avisa y los tests pasan); conviene actualizar a Node 22.22.2 o superior | Tomada | 2026-11-27 |
| D-34 | TypeScript fijado en 5.9.3 (ni 6 ni 7) | Alineado con las versiones probadas en Worth4Team. TypeScript 7 sigue siendo incompatible con typescript-eslint 8.x, que rompería el lint. Se revisará cuando typescript-eslint lo soporte | Tomada | 2026-11-27 |
| D-35 | Todas las dependencias con versión exacta (sin `^` ni `~`), `save-exact=true` en `.npmrc` y `packageManager` `pnpm@11.25.0` | Compilaciones reproducibles; los futuros `pnpm add` también quedan exactos. La versión de pnpm y las versiones exactas se alinean con las versiones probadas en Worth4Team (las que resuelve su lockfile) | Tomada | 2026-11-27 |
| D-36 | Tailwind v4 configurado solo en CSS (`@import "tailwindcss"` en `globals.css` y `@tailwindcss/postcss`), sin `tailwind.config.*` | Es la configuración por defecto de v4; los tokens de diseño se definirán en el paso 1.2 | Tomada | 2026-11-27 |
| D-37 | ESLint 9 (9.39.5, alineado con las versiones probadas en Worth4Team) con configuración plana (`next/core-web-vitals` y `next/typescript`); `pnpm lint` ejecuta `eslint . --max-warnings=0` y cualquier aviso falla; sin Prettier | `next lint` desapareció en Next 16; un aviso tolerado acaba ignorado. Los avisos inevitables se resuelven con una desactivación explícita y justificada | Tomada | 2026-11-27 |
| D-38 | Vitest 5.1.1 con jsdom 30.1.3 (alineado con las versiones probadas en Worth4Team), `globals: false`, tests junto al código (`*.test.ts(x)`), alias `@/*` a `src/*`; Vitest no recoge `tests/e2e/` | Estilo explícito y sin magia; los E2E son de Playwright | Tomada | 2026-11-27 |
| D-39 | Playwright sobre el build estático `out/` servido con `serve` en el puerto 4173; proyectos Pixel 7 y Desktop Chrome; el build va fuera de `webServer` | El público llega sobre todo desde el móvil; `serve` imita a Cloudflare Pages y el build se hace una sola vez | Tomada | 2026-11-27 |
| D-40 | `trailingSlash: false` en `next.config.ts` | Genera `about.html`, igual que Cloudflare Pages sirve `/about`; se mantienen las rutas D-30 sin barra final | Tomada | 2026-11-27 |
| D-41 | `next-env.d.ts` fuera del repositorio; `pnpm typecheck` ejecuta `next typegen && tsc --noEmit` | Es un archivo generado; `typegen` permite tipar en un clon limpio | Tomada | 2026-11-27 |
| D-42 | Las carpetas vacías del mapa de ARCHITECTURE se crean al usarse por primera vez, sin `.gitkeep` | Evita archivos de relleno; se registra como desviación del entregable literal del paso 0.2 | Tomada | 2026-11-27 |
| D-43 | `AGENTS.md`, generado por `next dev`, se versiona y `CLAUDE.md` lo importa con `@AGENTS.md` | Next lo recrea si falta; su bloque obliga a los agentes a leer la documentación de la versión instalada (`node_modules/next/dist/docs/`). Alternativa descartada: `agentRules: false` | Tomada | 2026-11-27 |

### Integración continua (paso 0.3)

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-44 | Alcance de la CI: un flujo `.github/workflows/ci.yml` con dos jobs paralelos y sin `needs`: `checks` (`lint`, `typecheck`, `test`, `build`) y `e2e` (`test:e2e` con Chromium). Se ejecuta en `pull_request` hacia `main`, `push` a `main` y `workflow_dispatch`. Sin despliegue ni secretos | Cada PR pasa la misma puerta que se usa en local; los jobs independientes dan feedback rápido y cada uno informa de su resultado | Tomada | 2026-11-27 |
| D-45 | Las versiones salen de los archivos del repositorio: Node de `.nvmrc` y pnpm de `packageManager` (sin literales en el flujo). Acciones fijadas por etiqueta mayor `@vN`, sin SHA ni Dependabot. Instalación con `pnpm install --frozen-lockfile`; la caché del almacén de pnpm la gestiona `actions/setup-node` | Una sola fuente de verdad para las versiones; un `lockfile` desalineado falla en lugar de reescribirse. Mismo enfoque que Worth4Team | Tomada | 2026-11-27 |
| D-46 | Endurecimiento: `permissions: contents: read`, `concurrency` por flujo y rama con `cancel-in-progress`, y `timeout-minutes` en cada job (15 `checks`, 20 `e2e`). En fallo de `e2e` se sube `test-results/` (trazas) como artefacto 7 días, sin tocar `playwright.config.ts` | Mínimo privilegio y sin ejecuciones obsoletas; la CI ya usa `retries: 2` y `trace: on-first-retry`, así que las trazas existen sin cambiar la configuración | Tomada | 2026-11-27 |
| D-47 | Test de contrato `tests/architecture/ci-workflow.contract.test.ts`: lee `ci.yml` como texto plano (sin dependencia YAML), entorno `node`, y `vitest.config.ts` incluye `tests/architecture/**`. La protección de la rama `main` (checks `checks` y `e2e` obligatorios) es un ajuste manual de GitHub, documentado en `docs/ARCHITECTURE.md` | Evita regresiones del flujo sin añadir dependencias; la protección no se automatiza | Tomada | 2026-11-27 |

### Despliegue y dominio (paso 0.4)

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-29 | Canal de despliegue: integración Git de Cloudflare Pages (proyecto `ignacio-freelance`, rama de producción `main`, vistas previas públicas por PR). Sin GitHub Actions ni Wrangler para desplegar. Cierra la parte de despliegue; la de CI se cerró en D-44 | Sin tokens ni secretos en el repositorio ni en GitHub; la CI sigue siendo solo la puerta de calidad | Tomada | 2026-11-30 |
| D-48 | `public/_headers` con `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'` y `Permissions-Policy` (cámara, micrófono, geolocalización, pagos y USB desactivados) en `/*`, y `Cache-Control: public, max-age=31536000, immutable` en `/_next/static/*`. Sin HSTS y sin CSP completa. Test de contrato `tests/architecture/cloudflare-deploy.contract.test.ts` | Endurecimiento barato y sin riesgo para una web estática; la CSP se limita a `frame-ancestors` para no bloquear la baliza de Web Analytics; HSTS es difícil de deshacer y se puede añadir más adelante; los archivos de `/_next/static/` llevan hash en el nombre | Tomada | 2026-11-30 |
| D-49 | `X-Robots-Tag: noindex` en `/*` hasta el paso 3.3. En 3.3 se elimina esa línea y se añade una regla `https://ignacio-freelance.pages.dev/*` con `noindex` para que el alias de producción de `pages.dev` siga sin indexarse | Una sola web indexable bajo el dominio propio (D-31); las vistas previas ya llevan `noindex` por defecto en Pages | Tomada | 2026-11-30 |
| D-50 | `www` redirige al raíz con una Single Redirect de Cloudflare (301, conserva ruta y consulta) más `www` como dominio personalizado de Pages; SSL/TLS Full (strict) y Always Use HTTPS activado. No se usa `public/_redirects` | La redirección de dominio es de zona, no del sitio estático; así se aplica también al tráfico que no llega a Pages | Tomada | 2026-11-30 |
| D-51 | pnpm se resuelve desde `packageManager` (11.25.0); `PNPM_VERSION` solo se añadiría si no se respetara. Node sale de `.nvmrc`. Confirmada en el primer build de producción (Node 22.23.4, pnpm 11.25.0, sin `PNPM_VERSION`) | Una sola fuente de verdad para las versiones (D-45) | Tomada | 2026-11-30 |
| D-52 | Traspaso completo del dominio en 0.4: exportar antes todos los registros DNS de Vercel, desactivar DNSSEC antes de cambiar los *nameservers*, archivar (no borrar) el proyecto antiguo de Vercel hasta verificar el paso y reactivar DNSSEC desde Cloudflare cuando la zona esté activa. Marcha atrás: restaurar los *nameservers* de Vercel (hasta 48 h) | Evita perder correo u otros registros y deja una vía de retorno | Tomada | 2026-11-30 |
| D-53 | Protección de `main` activada en 0.4 con el ruleset `protect-main`: PR obligatorio (0 aprobaciones), `checks` y `e2e` obligatorios y *force push* bloqueado. Cloudflare Web Analytics se activa desde Metrics del proyecto de Pages (inyección automática, sin código ni token en el repositorio) | Cierra el pendiente manual de D-47; la analítica no añade dependencias | Tomada | 2026-11-30 |
| D-54 | El repositorio es PÚBLICO para que el ruleset de `main` se aplique (los rulesets no se aplican en repositorios privados del plan gratuito de GitHub). Consecuencias: el código, la documentación y los correos de autor de los commits son públicos; el test de contrato `cloudflare-deploy.contract.test.ts` vigila que no haya secretos en el repositorio | Sin la regla en vigor, `main` quedaría sin protección; el usuario aceptó la exposición de los metadatos de autor | Tomada | 2026-11-30 |

### Dirección visual (paso 1.1)

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-20 | Dirección visual «La tarjeta de visita»: la página es la tarjeta que te pasa alguien de confianza, ampliada y funcional. Tarjeta de cartulina blanca (`#fbfbf8`) sobre una mesa de pizarra (`#2c3a35`), tinta casi negra (`#151515`) y un único verde profundo (`#1f5a46`) reservado al contacto. Una sola familia tipográfica (Hanken Grotesk) con saltos claros de peso; filetes finos en lugar de cajas; esquinas redondeadas y sombra suave de mesa. Primera pantalla en móvil: la tarjeta con monograma, nombre, oficio y el botón de WhatsApp dentro. Gesto propio: cuando el botón de la tarjeta sale de la pantalla, el borde superior de la tarjeta sube como botón fijo de WhatsApp; el CTA final es el reverso de la tarjeta. Referencia: `docs/design/reference.html`; contrato de dirección: `.impeccable/surfaces/src-app-page-tsx.md`. Alternativas presentadas: «La placa de azulejo» (asignada por el sorteo de la skill), «El cartel de fiestas» y el estándar de la categoría | El usuario la eligió entre las alternativas presentadas con `impeccable`. Responde a la primera creencia pedida («es una persona de fiar») y evita lo que el usuario descartó: aire de agencia, de startup tecnológica, amateur o llamativo. Riesgo asumido: es una dirección familiar en webs de profesionales | Tomada | 2026-11-30 |
| D-55 | Voz de la web: tuteo cercano («Te ayudo a…»), claro y sin jerga técnica; respetuoso, nunca de colegueo | Natural para quien llega por recomendación y contacta por WhatsApp | Tomada | 2026-11-30 |
| D-56 | El paso 1.1 no es un cambio SDD: su resultado es una referencia estática (`docs/design/reference.html`, página completa con textos provisionales, móvil y escritorio, `noindex`) más `PRODUCT.md`. No hay código en `src/`; los tokens y átomos llegan en 1.2 con SDD | Confirmado por el usuario al empezar el paso, como en el proyecto hermano | Tomada | 2026-11-30 |
| D-57 | Se versionan los archivos de la skill `impeccable`: `PRODUCT.md` (verdad de producto, raíz), `DESIGN.md` y `.impeccable/design.json` (sistema de diseño, cuando existan) y `.impeccable/surfaces/` (contrato de dirección). Sus carpetas de trabajo (`mocks/`, `review/`, `questions/`) se ignoran solas | Las sesiones futuras y la skill cargan desde ahí la dirección elegida | Tomada | 2026-11-30 |

### Sistema de diseño (paso 1.2)

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-58 | El monograma «IJ» se mantiene como marca tipográfica de la tarjeta (texto «IJ» en un círculo de 46px con borde verde de 2px). No es un logo ni un activo de marca: es una pieza tipográfica del sistema, el átomo `Monogram` | Lo confirmó el usuario al empezar el paso 1.2; no hay logo y el círculo con iniciales encaja con la tarjeta de visita (D-20) | Tomada | 2026-11-30 |
| D-59 | Tokens en CSS (`@theme` de `src/app/globals.css`), copiados de `DESIGN.md`: los 13 colores semánticos (la paleta por defecto de Tailwind se anula con `--color-*: initial`), escala tipográfica, radios, sombras, una sola curva de easing y espaciado. Los puntos de ruptura se reinician y solo existen `wide` (760px, `47.5rem`) y `desktop` (1024px, `64rem`), en `rem` para no mezclar unidades; el margen lateral y el aire entre secciones cambian ambos en `wide` | Cada elemento usa un nombre semántico y la paleta racionada no puede mezclarse con los verdes por defecto; `DESIGN.md` manda y la especificación se corrigió para que las secciones pasen a 128px desde `wide` | Tomada | 2026-11-30 |
| D-60 | Hanken Grotesk se carga con `next/font/google` como fuente variable: solo subconjunto `latin`, `display: swap`, sin lista de pesos y con `variable: '--font-hanken-grotesk'`, que `@theme inline` enlaza con `--font-sans`. Los pesos 400, 500, 700 y 800 son una convención de uso; el 600 no se usa nunca y un test lo vigila | La fuente se autoaloja en el build (sin peticiones a orígenes externos, exportación estática intacta) y un solo archivo variable pesa menos que varios estáticos | Tomada | 2026-11-30 |
| D-61 | Un único esquema oscuro: `viewport` exporta `themeColor: '#2c3a35'` (el `desk`) y `colorScheme: 'dark'`. No hay variantes `dark:` ni `prefers-color-scheme` | El escritorio de pizarra es la identidad del sitio; `color-scheme: dark` oscurece las barras de desplazamiento y los controles del navegador. El usuario confirmó `colorScheme` | Tomada | 2026-11-30 |
| D-62 | Átomos en `src/components/atoms/`, sin dependencias nuevas: `Button` polimórfico (`<a>` con `href`, `<button type="button">` sin él; variantes principal y secundaria; tamaños `default` de 60px y `dock` de 52px), `Link` con `<a>` nativo (no `next/link`, porque `/whatsapp` y `/llamar` son páginas de redirección con analítica, D-08), `Heading` y `Text` con variante visual independiente del elemento, `Icon` con SVG en línea (`chat`, `phone`, `globe`) y `Monogram`. Todo enlace con `target="_blank"` recibe `rel="noopener noreferrer"` (`src/lib/safe-rel.ts`) | Una pieza por función, accesible por defecto (icono decorativo salvo que lleve nombre), sin librería de iconos ni de utilidades de clases (`src/lib/cx.ts`) | Tomada | 2026-11-30 |
| D-63 | El contraste AA se garantiza con un test (`src/app/design-tokens.test.ts`) que lee los colores de `globals.css` (sin duplicar hex) y comprueba 14 parejas explícitas: texto ≥ 4.5:1, componentes de interfaz y anillos de foco ≥ 3:1. `desk-line` y `card-line` quedan exentos por ser decorativos. Un test aparte (`hygiene.test.ts`) impide hex, `outline-none` y peso 600 en los átomos | Si una pareja deja de cumplir, el test falla antes de llegar a producción | Tomada | 2026-11-30 |
| D-64 | El anillo de foco es de 3px con 3px de separación y toma su color de la variable `--focus-ring`: `focus-on-desk` por defecto y `green` dentro de cualquier superficie con `data-surface="card"`. La tarjeta, su reverso y la barra fija de la fase 2 deben llevar ese atributo | Un único gancho para toda superficie de cartulina, sin selectores por clase; la capa base queda por debajo de las utilidades de Tailwind | Tomada | 2026-11-30 |
| D-65 | Se omite `--green-tint` de la referencia: `DESIGN.md` es la fuente de verdad y no lo declara. El `padding-bottom` del `body` para la barra fija se aplaza a la fase 2 (lo introduce el componente que lo necesita). La comprobación visual de los átomos se hace sobre una ruta de pruebas temporal que no se publica ni se versiona | Mantener el sistema sin tonos que el diseño no usa y no adelantar trabajo de la fase 2 | Tomada | 2026-11-30 |

### Alojamiento, dominio y medición

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-05 | Alojamiento en Cloudflare Pages, plan gratuito (permite uso comercial). Se descartan Vercel Hobby (entendido como solo uso no comercial; ver D-26) y Vercel Pro (unos 20 $/mes) | Coste cero con uso comercial permitido | Tomada | 2026-11-27 |
| D-06 | El dominio `ignaciojimenezramirez.com` sigue registrado en Vercel. En el panel de Vercel se ponen los *nameservers* personalizados de Cloudflare y el dominio pasa a ser una zona de Cloudflare. Los registros DNS futuros (p. ej., correo) viven en Cloudflare | Cloudflare Pages exige que el dominio raíz sea una zona de Cloudflare; no hace falta transferir el registro | Tomada | 2026-11-27 |
| D-07 | Analítica con Cloudflare Web Analytics (gratuita y sin cookies), por lo que no hace falta banner de cookies | Medición suficiente sin fricción ni consentimiento | Tomada | 2026-11-27 |
| D-08 | Los clics en WhatsApp y llamada se cuentan con páginas intermedias de redirección (p. ej., `/whatsapp` → `wa.me`) que se registran como páginas vistas | Web Analytics no tiene eventos personalizados; una página vista por clic basta | Tomada | 2026-11-27 |

### Producto

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-09 | Producto: landing de captación para dos servicios: (a) webs para negocios y (b) automatizaciones a medida de procesos repetitivos o tediosos | Oferta freelance del usuario | Tomada | 2026-11-27 |
| D-10 | Captación principal por recomendación: el padre del usuario, que trata con muchos empresarios, comparte la URL; el usuario también vende en persona. Visitantes mayoritariamente desde el móvil. La web confirma la confianza prestada y hace el contacto trivial | Así llegarán los primeros clientes | Tomada | 2026-11-27 |
| D-11 | Conversión: CTA principal WhatsApp directo (enlace `wa.me`); secundario, llamada directa (enlace `tel:`). Después el usuario concierta una reunión. Sin formulario de contacto ni reserva de calendario | El usuario considera el formulario tedioso e impersonal; WhatsApp es lo natural para este público | Tomada | 2026-11-27 |
| D-12 | Sin precios en la web. Gancho: «primera consulta sin compromiso» | Cada proyecto es a medida; el precio se habla en la consulta | Tomada | 2026-11-27 |
| D-13 | Prueba social con proyectos propios contados por el problema que resuelven, no por la tecnología: buscahogar (ingesta y deduplicación automáticas de anuncios; la mejor prueba de automatización), ignacioymaria (aplicación con importación de datos desde Excel) y Worth4Team (juego web interactivo) | El público son empresarios, no técnicos | Tomada | 2026-11-27 |
| D-14 | Experiencia anterior en términos genéricos y traducida a resultados de negocio: 4 años como desarrollador frontend y full-stack (paneles de administración, herramientas de gestión de tarifas de envío, webs de control de catálogos de libros, pequeñas automatizaciones, webs de autoría de cursos online en formato libro e interactivo, recursos interactivos para cursos online). Sin detalles confidenciales. El nombre de la empresa queda abierto (D-24) | Credibilidad sin riesgo contractual | Tomada | 2026-11-27 |
| D-15 | Marca personal con el nombre «Ignacio Jiménez» y el dominio `ignaciojimenezramirez.com` (ya en propiedad) | Se vende la persona recomendada, no una agencia | Tomada | 2026-11-27 |
| D-16 | Web solo en español (supuesto comunicado al usuario) | El público es local e hispanohablante | Tomada | 2026-11-27 |
| D-17 | Estructura de una sola página: 1 Hero (nombre, frase de valor, CTA de WhatsApp y llamada); 2 Problema; 3 Servicios (webs y automatizaciones con ejemplos concretos); 4 Cómo trabajo (consulta gratuita → propuesta a medida → desarrollo y entrega); 5 Proyectos; 6 Sobre mí (experiencia y foto); 7 CTA final; 8 Pie con enlaces legales. En móvil, botón fijo de WhatsApp en la parte inferior | Estructura aprobada por el usuario | Tomada | 2026-11-27 |
| D-18 | Páginas obligatorias en España: Aviso legal (LSSI) y Política de privacidad | Requisito legal para una web con actividad económica | Tomada | 2026-11-27 |

### Convenciones

| ID | Decisión | Motivo | Estado | Fecha |
|---|---|---|---|---|
| D-25 | `.atl/` se añade a `.gitignore` y no se versiona | Contiene el índice de skills de la máquina del usuario, no del proyecto | Tomada | 2026-11-27 |
| D-30 | Rutas públicas en español: `/whatsapp`, `/llamar`, `/aviso-legal`, `/politica-privacidad` | La web es solo en español (D-16) | Tomada | 2026-11-27 |
| D-31 | `www` redirige al dominio raíz. La web lleva `noindex` hasta el paso 3.3 | Una sola URL canónica; no indexar una web a medio hacer | Tomada | 2026-11-27 |
| D-32 | Nombres de rama en inglés (`feature-0-foundations`, …) | Coherencia con el código y los cambios SDD (D-02) | Tomada | 2026-11-27 |

## Abiertas

Sin resultado decidido. Cada una se cierra en el paso indicado. No se adelanta en ningún documento.

| ID | Tema | Detalle | Estado | Se decide en |
|---|---|---|---|---|
| D-19 | Oferta de lanzamiento a cambio de testimonio | Recomendación registrada: los primeros 1–2 clientes recomendados, a precio reducido a cambio de un testimonio o caso de estudio. Es una decisión comercial, no de la web | Abierta | Paso 4.2 o antes de los primeros clientes |
| D-21 | Foto de «Sobre mí» | Estilo decidido en 1.1: retrato nuevo, natural, en color, de medio cuerpo y con luz de día. Falta hacer la foto y elegir el archivo | Abierta | Paso 2.4 (archivo final) |
| D-22 | Número de WhatsApp | Personal o WhatsApp Business | Abierta | Antes del paso 2.1 |
| D-23 | Datos de identificación legal y alta de autónomo | La LSSI exige nombre, NIF y datos de contacto en el Aviso legal. Alta de autónomo antes de facturar | Abierta | Paso 3.1 (alta: antes de la primera factura) |
| D-24 | Nombrar la empresa anterior | Revisar el contrato (confidencialidad) antes de citarla | Abierta | Paso 2.4 |
| D-26 | Restricción comercial de Vercel Hobby | Confirmar en las directrices de uso justo de Vercel. Solo informativa: D-05 ya está tomada | Abierta | Sin paso (informativa) |
| D-27 | Mensaje predefinido de WhatsApp | Si el enlace `wa.me` lleva un texto inicial (`?text=`) y cuál | Abierta | Paso 2.1 |
| D-28 | Mecanismo exacto de las páginas de redirección | Cómo se garantiza que Web Analytics registre la visita antes de redirigir (inyección automática del panel o fragmento manual, retardo, enlace de respaldo sin JS) | Abierta | Paso 3.2 |
