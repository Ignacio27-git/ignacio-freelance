// "Soy Ignacio" section copy (Spanish). Components render these strings, never inline.
type About = {
  readonly title: string;
  readonly paragraphs: readonly [string, string];
  readonly facts: readonly string[];
  readonly portraitAlt: string;
};

export const about = {
  title: "Soy Ignacio",
  paragraphs: [
    "Llevo cuatro años en IC Grupo construyendo software para empresas: paneles de gestión, herramientas internas y webs que usan cada día personas que no son técnicas.",
    "Ahora pongo esa experiencia al servicio de negocios como el tuyo, con trato directo: me escribes por WhatsApp y hablas siempre conmigo.",
  ],
  facts: [
    "Paneles para gestionar el día a día sin pelearse con hojas de cálculo",
    "Automatizaciones que quitan tareas repetitivas",
    "Webs y recursos interactivos para formación online",
  ],
  portraitAlt: "Ignacio Jiménez",
} as const satisfies About;
