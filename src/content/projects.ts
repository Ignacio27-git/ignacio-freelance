// "Problemas que ya he resuelto" section copy (Spanish). Components render these
// strings, never inline. Image src and dimensions live in the component; alt is copy.
export type ProjectId = "buscahogar" | "ignacioymaria";

type Projects = {
  readonly title: string;
  readonly intro: string;
  readonly items: readonly {
    readonly id: ProjectId;
    readonly name: string;
    readonly problem: string;
    readonly solution: string;
    readonly alt: string;
  }[];
};

export const projects = {
  title: "Problemas que ya he resuelto",
  intro: "Proyectos propios, hechos para resolver problemas reales.",
  items: [
    {
      id: "buscahogar",
      name: "buscahogar",
      problem:
        "Revisar a mano cientos de anuncios repetidos en varios portales.",
      solution:
        "Un sistema que recoge los anuncios solo, quita los duplicados y deja una lista limpia.",
      alt: "buscahogar: viviendas en alquiler de Granada reunidas en una sola lista, con su precio y su ubicación en el mapa.",
    },
    {
      id: "ignacioymaria",
      name: "ignacioymaria",
      problem:
        "Tener los datos en un Excel y querer usarlos en una aplicación.",
      solution:
        "Una aplicación que importa los datos directamente desde Excel.",
      alt: "ignacioymaria: tabla de películas con la nota de cada uno, la media y la fecha, con datos de ejemplo.",
    },
  ],
} as const satisfies Projects;
