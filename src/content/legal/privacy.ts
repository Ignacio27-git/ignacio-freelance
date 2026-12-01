import type { LegalDocument } from "@/content/legal/types";

// Política de privacidad (RGPD art. 13, LOPDGDD), Spanish only (D-16). Owner
// data enters through tokens; no identity literals here. Draft pending human
// legal review and a live Set-Cookie check (ROADMAP launch checklist).
export const privacy = {
  title: "Política de privacidad",
  metaTitle: "Política de privacidad · Ignacio Jiménez",
  description:
    "Cómo se tratan tus datos personales al contactar por WhatsApp o por teléfono y al visitar el sitio: responsable, finalidades, bases legales, conservación y derechos.",
  lastUpdated: "2026-12-01",
  intro: [
    "Esta política explica cómo se tratan los datos personales conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).",
  ],
  sections: [
    {
      id: "responsable",
      title: "Responsable del tratamiento",
      blocks: [
        {
          kind: "facts",
          items: [
            { term: "Responsable", value: [{ owner: "name" }] },
            { term: "NIF", value: [{ owner: "nif" }] },
            { term: "Domicilio", value: [{ owner: "address" }] },
            { term: "Correo electrónico", value: [{ owner: "email" }] },
            { term: "Teléfono", value: [{ owner: "phone" }] },
          ],
        },
      ],
    },
    {
      id: "datos",
      title: "Datos que se tratan",
      blocks: [
        {
          kind: "p",
          text: ["El sitio no tiene cuentas de usuario y solo trata estos datos:"],
        },
        {
          kind: "list",
          items: [
            [
              "los que me facilitas al escribirme por WhatsApp o al llamarme: tu número de teléfono, tu nombre si lo das y el contenido de tu consulta;",
            ],
            [
              "datos técnicos de la conexión (por ejemplo, la dirección IP y el navegador) que procesa el servicio de alojamiento para servir y proteger el sitio;",
            ],
            ["estadísticas de visitas anónimas y agregadas."],
          ],
        },
      ],
    },
    {
      id: "finalidades",
      title: "Finalidades y bases legales",
      blocks: [
        {
          kind: "list",
          items: [
            [
              "Responder a tu consulta y preparar un presupuesto o prestar el servicio acordado. Base: art. 6.1.b RGPD (medidas precontractuales y ejecución del contrato; un acuerdo por WhatsApp ya es un contrato verbal).",
            ],
            [
              "Alojar el sitio, garantizar su seguridad y medir de forma agregada las visitas. Base: art. 6.1.f RGPD (interés legítimo en que el sitio funcione y sea seguro).",
            ],
            [
              "Conservar la facturación y cumplir las obligaciones fiscales si se emite factura. Base: art. 6.1.c RGPD (obligación legal).",
            ],
          ],
        },
        {
          kind: "p",
          text: [
            "El contacto se hace siempre por WhatsApp o por teléfono, fuera de este sitio.",
          ],
        },
      ],
    },
    {
      id: "conservacion",
      title: "Conservación",
      blocks: [
        {
          kind: "p",
          text: [
            "Los datos de tu consulta se conservan mientras dure la consulta o la relación profesional y, después, durante los plazos legales aplicables (por ejemplo, los fiscales, si se emite factura).",
          ],
        },
        {
          kind: "p",
          text: [
            "Según la documentación publicada por Cloudflare, las estadísticas de Web Analytics se conservan 7 días sin muestrear y 6 meses en forma de muestra agregada.",
          ],
        },
      ],
    },
    {
      id: "destinatarios",
      title: "Destinatarios y encargados",
      blocks: [
        {
          kind: "list",
          items: [
            [
              "Cloudflare, Inc., como encargado del tratamiento: alojamiento del sitio y estadísticas de visitas (",
              {
                link: {
                  href: "https://www.cloudflare.com/privacypolicy/",
                  label: "política de privacidad de Cloudflare",
                },
              },
              ").",
            ],
            ["Las administraciones públicas, solo cuando una ley lo exija."],
          ],
        },
        {
          kind: "p",
          text: [
            "El sitio solo enlaza a WhatsApp y no le envía ningún dato. WhatsApp Ireland Limited (grupo Meta) actúa como tercero independiente, bajo su propia política (",
            {
              link: {
                href: "https://www.whatsapp.com/legal/privacy-policy-eea",
                label: "política de privacidad de WhatsApp",
              },
            },
            "). Una vez que te pongas en contacto, el responsable de los datos que recibo es el titular de este sitio.",
          ],
        },
      ],
    },
    {
      id: "transferencias",
      title: "Transferencias internacionales",
      blocks: [
        {
          kind: "p",
          text: [
            "Cloudflare, Inc. y Meta (WhatsApp) tienen sede en Estados Unidos, por lo que pueden producirse transferencias de datos a ese país. Se amparan en el Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework) y, cuando proceda, en las cláusulas contractuales tipo aprobadas por la Comisión Europea.",
          ],
        },
      ],
    },
    {
      id: "derechos",
      title: "Tus derechos",
      blocks: [
        {
          kind: "p",
          text: [
            "Puedes ejercer los derechos de acceso, rectificación, supresión, limitación del tratamiento, portabilidad y oposición escribiendo a ",
            { owner: "email" },
            " o por correo postal a ",
            { owner: "address" },
            ", indicando el derecho que ejercitas y un modo de identificarte.",
          ],
        },
        {
          kind: "p",
          text: [
            "Si consideras que se han vulnerado tus derechos, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD): ",
            { link: { href: "https://www.aepd.es", label: "aepd.es" } },
            ".",
          ],
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies y medición",
      blocks: [
        {
          kind: "p",
          text: [
            "El sitio no usa cookies ni almacenamiento local desde su propio código.",
          ],
        },
        {
          kind: "p",
          text: [
            "Para saber cuántas personas lo visitan se usa Cloudflare Web Analytics, que mide de forma anónima y agregada, sin cookies ni identificadores personales, sin seguimiento entre sitios y sin que el proveedor reutilice los datos para sus propios fines.",
          ],
        },
        {
          kind: "p",
          text: [
            "Cloudflare puede usar cookies técnicas de seguridad estrictamente necesarias para prestar el servicio. Por eso el sitio no muestra un aviso de cookies.",
          ],
        },
      ],
    },
    {
      id: "cambios",
      title: "Cambios en esta política",
      blocks: [
        {
          kind: "p",
          text: [
            "Esta política puede actualizarse. La fecha de la última actualización figura al principio de esta página.",
          ],
        },
      ],
    },
  ],
} as const satisfies LegalDocument;
