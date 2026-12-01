import type { LegalDocument } from "@/content/legal/types";

// Aviso legal (LSSI-CE art. 10), Spanish only (D-16). Owner data enters through
// tokens resolved from config/owner.ts; this module holds no identity literals.
// Draft pending human legal review (ROADMAP launch checklist).
export const notice = {
  title: "Aviso legal",
  metaTitle: "Aviso legal · Ignacio Jiménez",
  description:
    "Aviso legal del sitio web: datos identificativos del titular, condiciones de uso, propiedad intelectual, responsabilidad y legislación aplicable.",
  lastUpdated: "2026-12-01",
  intro: [
    "Este aviso legal se publica en cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE).",
  ],
  sections: [
    {
      id: "identificacion",
      title: "Datos identificativos",
      blocks: [
        {
          kind: "facts",
          items: [
            { term: "Titular", value: [{ owner: "name" }] },
            { term: "NIF", value: [{ owner: "nif" }] },
            { term: "Domicilio", value: [{ owner: "address" }] },
            { term: "Correo electrónico", value: [{ owner: "email" }] },
            { term: "Teléfono", value: [{ owner: "phone" }] },
          ],
        },
        {
          kind: "p",
          text: [
            "Actividad: desarrollo de sitios web para negocios y automatizaciones a medida de procesos repetitivos.",
          ],
        },
      ],
    },
    {
      id: "objeto",
      title: "Objeto",
      blocks: [
        {
          kind: "p",
          text: [
            "Este aviso regula el acceso y el uso del sitio web ignaciojimenezramirez.com. El sitio es informativo: no permite contratar servicios ni realizar pagos en línea.",
          ],
        },
        {
          kind: "p",
          text: [
            "Acceder al sitio implica aceptar estas condiciones. Si no estás de acuerdo con ellas, te pedimos que no lo utilices.",
          ],
        },
      ],
    },
    {
      id: "condiciones-de-uso",
      title: "Condiciones de uso",
      blocks: [
        {
          kind: "p",
          text: [
            "El uso del sitio debe ser lícito y diligente. Queda prohibido:",
          ],
        },
        {
          kind: "list",
          items: [
            ["introducir o difundir programas o código dañino;"],
            ["alterar, dañar o dificultar el funcionamiento del sitio;"],
            ["usar el sitio para fines contrarios a la ley o a la buena fe."],
          ],
        },
      ],
    },
    {
      id: "propiedad",
      title: "Propiedad intelectual e industrial",
      blocks: [
        {
          kind: "p",
          text: [
            "Los textos, el diseño, el código y las imágenes del sitio pertenecen a su titular, salvo indicación en contrario. No se permite su reproducción, distribución ni transformación sin autorización expresa.",
          ],
        },
        {
          kind: "p",
          text: [
            "Las marcas y los nombres de terceros, como WhatsApp, pertenecen a sus respectivos titulares y se mencionan solo para identificar el canal de contacto.",
          ],
        },
      ],
    },
    {
      id: "responsabilidad",
      title: "Responsabilidad",
      blocks: [
        {
          kind: "p",
          text: [
            "El titular no garantiza la disponibilidad continua del sitio y puede suspenderlo o modificarlo sin previo aviso.",
          ],
        },
        {
          kind: "p",
          text: [
            "El contenido tiene carácter orientativo: no constituye una oferta vinculante ni incluye precios. Cualquier servicio se acuerda de forma individual con cada persona o empresa.",
          ],
        },
      ],
    },
    {
      id: "enlaces-externos",
      title: "Enlaces externos",
      blocks: [
        {
          kind: "p",
          text: [
            "El sitio enlaza con servicios de terceros. Los botones de WhatsApp y de llamada telefónica te sacan del sitio: abren la aplicación de mensajería o de llamadas de tu dispositivo, que se rige por sus propias condiciones.",
          ],
        },
        {
          kind: "p",
          text: [
            "El titular no controla los contenidos ajenos ni responde de ellos. Si tienes conocimiento de que un enlace lleva a un contenido ilícito, escribe al correo de contacto y se retirará.",
          ],
        },
      ],
    },
    {
      id: "legislacion",
      title: "Legislación y jurisdicción",
      blocks: [
        {
          kind: "p",
          text: [
            "Este aviso se rige por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales que correspondan según la normativa aplicable; si eres consumidor, los de tu domicilio.",
          ],
        },
      ],
    },
  ],
} as const satisfies LegalDocument;
