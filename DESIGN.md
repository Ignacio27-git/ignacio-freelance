---
name: Ignacio Jiménez
description: Tarjeta de visita sobre un escritorio de pizarra; la recomendación convertida en objeto.
colors:
  desk: "#212833"
  desk-deep: "#191f28"
  desk-line: "#38414e"
  on-desk: "#f2f4f7"
  on-desk-muted: "#b6bfcc"
  card: "#fbfbf9"
  card-line: "#e1e3e6"
  ink: "#13161b"
  ink-muted: "#525a65"
  accent: "#1d3a63"
  accent-deep: "#142b4b"
  on-accent: "#ffffff"
  focus-on-desk: "#9dc3f0"
  whatsapp: "#1daa61"
typography:
  display:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  display-wide:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline-wide:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title-step:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.2
  lead:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  action:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.09em"
rounded:
  focus: "6px"
  button: "10px"
  card: "14px"
  full: "50%"
spacing:
  gutter: "16px"
  gutter-wide: "32px"
  section: "88px"
  section-wide: "128px"
  card-pad: "28px 24px 12px"
  card-pad-wide: "44px 44px 20px"
components:
  button-whatsapp:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "60px"
  button-whatsapp-hover:
    backgroundColor: "{colors.accent-deep}"
  floating-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    size: "56px"
  floating-call:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "56px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  card-row:
    textColor: "{colors.ink}"
    height: "56px"
    padding: "6px 0"
  monogram:
    textColor: "{colors.accent}"
    rounded: "{rounded.full}"
    size: "46px"
---

# Design System: Ignacio Jiménez

## Overview

**Creative North Star: "La tarjeta que alguien te pasó"**

El sistema es una tarjeta de visita de cartulina blanca y gruesa apoyada sobre un escritorio de pizarra oscura. La página no imita una agencia ni una plantilla de freelance: es la tarjeta que un conocido entregó («llámale de mi parte»), ampliada para que funcione. La tarjeta es el único objeto con cuerpo propio; todo lo demás es texto compuesto directamente sobre el escritorio, separado por filetes finos y no por cajas.

La densidad es baja y la lectura, tranquila: una sola familia grotesca en pasos de peso claros, cuerpo de 18px pensado para leer en el móvil y al sol, y mucho aire vertical entre secciones. El color está racionado: tinta casi negra azulada sobre cartulina, texto claro sobre pizarra, y un único azul tinta reservado para la acción de contacto. El movimiento es una gramática corta, con un gesto por intención: la tarjeta del Hero entra al cargar, los bloques de las secciones aparecen al hacer scroll, la tarjeta final gira hacia su sitio, los botones responden al pulsar y el borde superior de la tarjeta sube desde abajo como barra fija cuando el botón de WhatsApp sale de la pantalla.

**Key Characteristics:**
- Dos materiales: cartulina (`card`) y escritorio (`desk`); nada intermedio.
- Un solo acento, el azul tinta, y solo para contactar.
- Una familia tipográfica (Hanken Grotesk) con saltos de peso 400 / 500 / 700 / 800.
- Filetes de 1px y 2px en lugar de cajas y tarjetas de servicio.
- Esquinas redondeadas de cartulina y sombra blanda y desplazada, la de un objeto apoyado.

## Colors

Paleta de dos materiales casi neutros, un azul tinta profundo, y nada más.

### Primary
- **Azul de contacto** (`accent`): fondo del botón de WhatsApp, borde y letras del monograma. Es el único color con croma real de la página.
- **Azul de contacto, presionado** (`accent-deep`): estado hover del botón de WhatsApp.
- **Blanco sobre azul** (`on-accent`): texto e icono del botón de WhatsApp.

### Neutral
- **Pizarra de escritorio** (`desk`): fondo de la página y `theme-color` del navegador.
- **Pizarra en sombra** (`desk-deep`): pista de la barra de desplazamiento y huecos de imagen sobre el escritorio.
- **Filete de pizarra** (`desk-line`): filetes de 1px entre filas de listas, pie y separadores sobre el escritorio.
- **Tiza** (`on-desk`): texto principal sobre el escritorio y filetes de 2px que encabezan servicios y pasos.
- **Tiza apagada** (`on-desk-muted`): entradillas, descripciones, numerales de pasos y el texto de presentación sobre el escritorio.
- **Cartulina** (`card`): superficie de la tarjeta, su reverso (CTA final) y la barra fija.
- **Filete de cartulina** (`card-line`): filetes de 1px dentro de la tarjeta (bajo el oficio, entre filas).
- **Tinta** (`ink`): texto principal sobre la cartulina.
- **Tinta apagada** (`ink-muted`): oficio, etiquetas de fila y textos secundarios sobre la cartulina.
- **Azul de foco** (`focus-on-desk`): anillo de foco de 3px sobre el escritorio. Dentro de la cartulina el anillo pasa a `accent`.

### Named Rules
**La regla del azul que llama.** El azul solo aparece en la acción de contacto y en la marca de la tarjeta (monograma). Ningún titular, enlace, icono decorativo ni fondo de sección lo usa.

**La regla de los dos materiales.** Cada elemento vive en la cartulina o en el escritorio y toma su pareja de colores (`ink`/`ink-muted`/`card-line` o `on-desk`/`on-desk-muted`/`desk-line`). No se mezclan pares entre materiales.

## Typography

**Display Font:** Hanken Grotesk (con system-ui, sans-serif)
**Body Font:** Hanken Grotesk (con system-ui, sans-serif)

**Character:** Una sola grotesca humanista, cercana y legible, que jerarquiza por peso y tamaño y no por cambio de familia. El 800 con tracking negativo da la voz del nombre y los titulares; el 400 a 18px sostiene la lectura.

### Hierarchy
- **Display** (800, 40px móvil / 56px desde 760px, interlineado 1, tracking -0.025em): solo el nombre en la tarjeta.
- **Headline** (800, 32px / 46px, interlineado 1.08, tracking -0.02em, `text-wrap: balance`, máximo 20ch): titulares de sección sobre el escritorio y del reverso.
- **Title** (800, 26px, interlineado 1.15, tracking -0.015em): nombres de servicio y de proyecto.
- **Title step** (700, 22px, interlineado 1.2): títulos de los pasos del proceso.
- **Lead** (400, 19px / 21px, 1.55, máximo 46ch): entradilla bajo el titular; también filas de listas y el problema de cada proyecto (19px).
- **Body** (400, 18px, 1.55, entre 34ch y 52ch según bloque): texto corrido.
- **Action** (700, 20px; 18px en la barra fija): etiqueta del botón de WhatsApp.
- **Label** (700, 14px, tracking 0.09em, mayúsculas): solo las etiquetas de campo de las filas de la tarjeta («Teléfono», «Pásala»).
- Notas secundarias: oficio en la tarjeta (19px / 22px, `ink-muted`), frase de entrada sobre el escritorio (16px / 18px, `on-desk-muted`), pie (15px).
- Numerales de paso: 800, 40px, `on-desk-muted`, cifras tabulares.

### Named Rules
**La regla de una sola familia.** Todo el sistema usa Hanken Grotesk. La jerarquía se construye con los pesos 400, 500, 700 y 800; no se añade una segunda familia para titulares.

**La regla de la etiqueta de campo.** Las mayúsculas espaciadas existen solo como etiqueta de campo dentro de una fila de la tarjeta, como en una tarjeta de visita impresa. Nunca encabezan una sección ni flotan sobre un titular.

## Layout

Columna única centrada con `max-width: 1040px` y margen lateral (`gutter`) de 16px en móvil y 32px desde 760px. Las secciones del escritorio se separan con 88px de aire en móvil y 128px desde 760px; no hay fondos alternos ni bandas.

- **Tarjeta (hero):** en móvil ocupa todo el ancho tras una línea de texto sobre el escritorio y deja el botón de WhatsApp dentro del primer viewport. Desde 760px se centra en una columna de hasta 560px con 72px de margen superior.
- **Listas regladas:** problemas, ejemplos y datos se componen como filas separadas por filetes de 1px; desde 760px la lista de tareas pasa a dos columnas con 48px de separación.
- **Servicios:** dos columnas desde 760px (64px de separación), cada una encabezada por un filete de 2px en `on-desk`.
- **Pasos:** filas con numeral a la izquierda en móvil; tres columnas desde 760px, cada una con filete superior de 2px.
- **Proyectos:** imagen y texto apilados en móvil; desde 760px, rejilla 1.1fr / 1fr que alterna el lado de la imagen.
- **Sobre mí:** retrato y texto apilados; desde 760px, columna fija de 340px y texto.
- **Botones flotantes:** solo por debajo de 1024px; el `body` reserva `140px + safe-area-inset-bottom` abajo (16 + 56 + 12 + 56 + 16) para que no tapen el pie.
- Objetivos táctiles de 44px mínimo en enlaces y botones secundarios; 60px en el botón principal.

## Elevation & Depth

La profundidad es física y escasa: solo los objetos de cartulina (tarjeta, reverso, barra fija) y el retrato proyectan sombra, la de algo apoyado sobre la mesa con luz cenital. Todo lo que es texto sobre el escritorio es plano.

### Shadow Vocabulary
- **Sombra de escritorio** (`box-shadow: 0 2px 4px rgba(0,0,0,.18), 0 18px 40px rgba(0,0,0,.32)`): tarjeta, reverso y retrato.
- **Sombra de borde que sube** (`box-shadow: 0 -2px 4px rgba(0,0,0,.12), 0 -12px 32px rgba(0,0,0,.28)`): la barra fija, proyectando hacia arriba.

### Named Rules
**La regla del objeto apoyado.** Solo la cartulina tiene sombra, y siempre blanda y difusa. Las secciones del escritorio no llevan sombras, cajas ni fondos elevados.

## Shapes

Esquinas de cartulina troquelada: 14px en tarjeta, reverso, barra fija, retrato y huecos de imagen; 10px en el botón de WhatsApp; 6px en el anillo de foco; círculo completo en el monograma (borde de 2px). Los separadores son filetes de 1px (filas, listas, pie) y de 2px (cabecera de servicio y de paso). Los iconos son trazos SVG de 22px, grosor 1.8, terminaciones redondeadas, en `currentColor`.

## Components

### Buttons
Botón de WhatsApp: firme, ancho, inequívoco.
- **Shape:** esquinas suaves (10px).
- **Primary:** fondo `accent`, texto `on-accent` 700 a 20px, icono de chat de 22px con 10px de separación, alto mínimo de 60px, ancho completo dentro de la tarjeta y del reverso.
- **Hover / Focus:** hover pasa a `accent-deep`; activo escala a 0.985 y, como estado presionado, copia el hover (azul presionado en el botón primario, subrayado en el secundario); transición de 0.2s con la curva de salida exponencial. Foco de 3px en `accent` dentro de la cartulina.
- **Botones flotantes:** ya no son una variante de este botón; son círculos de 56px solo con icono (véase «Botones flotantes»).
- **Acción secundaria:** la llamada y el compartir son enlaces o botones de texto en 700 con icono de trazo y subrayado al pasar el cursor; nunca un segundo botón relleno.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** `card`, texto `ink`.
- **Shadow Strategy:** sombra de escritorio (ver Elevation & Depth).
- **Border:** ninguno; los filetes internos van en `card-line`.
- **Internal Padding:** 28px 24px 12px en móvil; 44px 44px 20px desde 760px (reverso: 28px 24px 24px y 44px 44px 36px).
- **Estructura:** monograma, nombre (Display), oficio, filete, botón de WhatsApp, filas de campo.
- La tarjeta es un objeto único con versiones fijas (anverso, reverso, borde-barra); no se usa como contenedor genérico de servicios o proyectos.

### Card rows
- Fila de 56px mínimo con etiqueta de campo (Label, `ink-muted`) a la izquierda y acción en 700 a la derecha, separadas por filetes `card-line`; la última fila sin filete.
- Fila del teléfono del anverso (D-142): 16px por encima, respecto al botón de WhatsApp, sin altura mínima. El número y la acción nunca se parten; si no caben en una línea (pantallas estrechas o texto ampliado), la acción baja a la línea siguiente alineada a la izquierda.

### Navigation
- No hay menú. El pie lleva los enlaces legales en `on-desk-muted` a 15px con 44px de alto táctil, sobre un filete superior `desk-line`.

### Monogram
- Círculo de 46px con borde de 2px y letras 800 a 16px en `accent`. Aparece en el anverso y en el reverso de la tarjeta. Las letras «IJ» son una pieza tipográfica confirmada (D-58), no un logo ni un activo de marca.

### Botones flotantes (componente firma)
Dos círculos de 56px solo con icono, anclados a la esquina inferior derecha por debajo de 1024px: llamada arriba (cartulina `card` con icono `ink`, 14,3:1 sobre la mesa) y WhatsApp debajo (fondo `whatsapp` `#1daa61`, excepción única a la paleta, con el glifo en `on-accent`, 3,01:1). Separación de 12px entre ellos y margen de 16px más el área segura a la derecha y abajo; sombra `desk`. El orden del DOM coincide con el visual y los nombres accesibles son los de los textos de contacto del Hero; el de WhatsApp avisa de la pestaña nueva. Foco de dos tonos: contorno `focus-on-desk` más un anillo `ink`, visible sobre la mesa y sobre la cartulina. Al pulsar, escala 0,94 en 160ms (solo con `motion-safe`). Entran y salen juntos con un fundido y un desplazamiento de 12px (`opacity` y `translate`) en 350ms con `ease-out`; con movimiento reducido, el mismo fundido sin desplazamiento (D-150). Se ocultan mientras cualquier parte de la tarjeta del Hero o de la tarjeta final está en pantalla, así nunca se montan sobre la cartulina (D-157). Mientras están ocultos, salen del orden de tabulación y del árbol de accesibilidad (`visibility: hidden` e `inert`). Decisiones D-151 a D-155 y D-157.

## Do's and Don'ts

### Do:
- **Do** reservar `accent` para la acción de contacto y el monograma.
- **Do** componer el contenido de sección como texto directo sobre el escritorio, separado por filetes de 1px `desk-line` y cabeceras de 2px `on-desk`.
- **Do** mantener cada elemento en un solo material con su par de colores (cartulina: `ink`/`ink-muted`; escritorio: `on-desk`/`on-desk-muted`).
- **Do** componer el movimiento con una gramática fija de cinco gestos y una sola curva temporal, `cubic-bezier(.16, 1, .3, 1)` (`--ease-out-expo`), y dejar la página estática con `prefers-reduced-motion`, salvo el fundido de los botones flotantes (D-144, D-146, D-150):
  - **Entrada de la tarjeta del Hero:** fundido y desplazamiento de 12px en 500ms al cargar; la nota, solo fundido en 300ms.
  - **Aparición al hacer scroll:** fundido y desplazamiento de 16px por título y por bloque (nunca por una sección entera), vinculados al scroll con `linear` y `entry 0% entry 35%`; sin respaldo temporal donde no hay `animation-timeline`.
  - **Giro de la tarjeta final:** `rotateY(-10deg)` con perspectiva de 1200px desde el borde izquierdo, vinculado al scroll con `linear` y `entry 10% cover 20%`.
  - **Respuesta al pulsar:** fondo en 200ms y escala 0,985 en 160ms (solo con `motion-safe`).
  - **Relevo de los botones flotantes:** fundido y desplazamiento de 12px en 350ms con `ease-out` (D-150, enmienda D-138); con movimiento reducido, el mismo fundido sin desplazamiento.
- **Do** mantener objetivos táctiles de 44px como mínimo y el botón de WhatsApp a 60px dentro del primer viewport en móvil.
- **Do** usar iconos SVG de trazo (22px, 1.8) en `currentColor`.

### Don't:
- **Don't** convertir servicios, pasos o proyectos en una fila de tarjetas iguales; la cartulina es solo la tarjeta de visita y sus versiones.
- **Don't** añadir un segundo color de acento ni teñir titulares o fondos de sección.
- **Don't** usar mayúsculas espaciadas como antetítulo o rótulo de sección; solo como etiqueta de campo de una fila de la tarjeta.
- **Don't** usar sombras duras o desplazadas sin desenfoque, ni sombras en elementos del escritorio.
- **Don't** introducir una segunda familia tipográfica.
