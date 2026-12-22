# Lista de comprobación en móvil real (paso 4.1)

Bloquea el lanzamiento, no el merge. Probar en iOS Safari y en Android Chrome sobre la URL desplegada. Marcar cada punto como correcto (OK) o fallido (KO) y anotar el dispositivo.

| Comprobación | iOS Safari | Android Chrome |
|---|---|---|
| El botón de WhatsApp abre la aplicación (o WhatsApp Web) con el mensaje ya escrito | [X] | [X] |
| El botón de llamada abre el marcador con el número correcto | [X] | [X] |
| `/whatsapp` y `/llamar`: se ve el estado, redirige y el enlace de respaldo funciona | [X] | [X] |
| Zona segura y muesca: los botones flotantes no quedan tapados ni pegados al borde | [X] | [X] |
| Los botones flotantes no tapan el contenido enfocado ni el final de la página (hueco de 140 px, D-153) | [X] | [X] |
| Pellizco para ampliar funciona y no rompe el diseño | [X] | [X] |
| Modo horizontal: sin desbordamiento y con los botones flotantes usables | [X] | [X] |
| Iconos de 22 px de «Servicios» legibles (arrastre del paso 2.2) | [X] | [X] |
| Respuesta visual al pulsar botones y enlaces (`:active`; en iOS puede no aplicarse, D-132) | [X] | [X] |
| Cloudflare Web Analytics registra la portada, `/whatsapp` y `/llamar` (D-110, paso 0.4) | [X] | [X] |
| Relevo de los botones flotantes (D-135, D-157): ocultos al cargar con la tarjeta del Hero a la vista; aparecen solo cuando la tarjeta sale entera por arriba y desaparecen en cuanto asoma la tarjeta final; nunca se montan sobre una tarjeta; con la barra de direcciones que se encoge o se expande el estado no cambia; al girar el móvil el estado coincide con lo que se ve; al recargar con la página desplazada no hay destello; los botones ocultos no reciben el foco con el tabulador | [X] | [ ] |
| Movimiento (D-144 a D-148): la tarjeta del Hero entra al cargar sin parpadeo; los títulos y bloques aparecen al hacer scroll, también en Safari (líneas de tiempo por scroll); en un navegador sin ellas todo se ve sin animar | [X] | [X] |
| Giro de la tarjeta final: se siente natural, no hay desbordamiento horizontal mientras gira y los botones quedan pulsables al llegar al final; los botones flotantes se ocultan sin saltos (D-133) | [X] | [X] |
| Movimiento reducido activado en el sistema: ninguna animación de entrada, aparición o giro; el pulsado no escala | [ ] | [ ] |
| Botones flotantes (D-151): los dos círculos de 56 px se ven y se pulsan con el pulgar sin tocar el otro | [X] | [ ] |
| El botón flotante de llamada abre el marcador con el número correcto pasando por `/llamar` | [X] | [ ] |
| El botón flotante de WhatsApp abre la aplicación pasando por `/whatsapp` | [X] | [ ] |
| Modo horizontal con muesca: los botones flotantes respetan el área segura derecha y no se pegan al borde | [X] | [ ] |
| Foco visible con teclado externo sobre la mesa y sobre la tarjeta (contorno claro más anillo oscuro) | [X] | [ ] |
| Final de la página: el enlace del pie («Política de privacidad») queda libre, también en horizontal | [X] | [ ] |
| Pulsar botones: respuesta de escala breve (0,985) y cambio de fondo sin tirones | [X] | [X] |
| Relevo suave de los botones flotantes (D-150): aparecen y desaparece con un fundido y una subida de 12 px en unos 350 ms, sin golpe | [X] | [ ] |

Nota (2026-12-22, paso 5.2): la anotación del usuario «el botón fijo aparece de repente» se resolvió en D-150. Una página de diagnóstico mostró que en el iPhone (iOS 27.2) `prefers-reduced-motion` no estaba activo: el golpe era el relevo normal, no el modo reducido. La fila de movimiento reducido sigue sin comprobar en iOS y en Android.
