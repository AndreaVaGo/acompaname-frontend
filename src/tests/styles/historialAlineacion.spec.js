import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Las tarjetas del historial de una misma fila comparten las alturas de cada parte,
// así el recuadro de datos y el pie quedan alineados aunque haya distinto número de etiquetas.
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
const vista = readFileSync("src/views/common/HistorialView.vue", "utf-8");

describe("Alineación de las tarjetas del historial", () => {
  test("la lista usa una rejilla de dos columnas sin espacio entre filas propio", () => {
    expect(vista).toMatch(/\.historial__grid\s*\{[^}]*display:\s*grid/);
    expect(vista).toMatch(/\.historial__grid\s*\{[^}]*row-gap:\s*0/);
  });

  test("cada tarjeta deja su espacio inferior con un margen", () => {
    expect(vista).toMatch(/\.historial__card\s*\{[^}]*margin-bottom:\s*var\(--gap-md\)/);
  });

  test("la tarjeta usa una sub-rejilla de 5 filas", () => {
    expect(vista).toMatch(/@supports\s*\(grid-template-rows:\s*subgrid\)/);
    expect(vista).toMatch(/grid-row:\s*span\s*5/);
    expect(vista).toMatch(/grid-template-rows:\s*subgrid/);
  });

  test("las etiquetas no se estiran: se quedan arriba y el hueco queda en blanco", () => {
    expect(vista).toMatch(/\.historial__necesidades\s*\{[^}]*grid-row:\s*3;[^}]*align-content:\s*flex-start/);
  });

  test("el botón del pie es un bloque en línea para no quedar pegado a la línea", () => {
    expect(vista).toMatch(/\.historial__footer\s*\{[\s\S]*?&\s*\.btn\s*\{[^}]*display:\s*inline-block/);
  });

  test("el botón de valorar va en ocre, el color de lo pendiente, con texto oscuro", () => {
    expect(vista).toMatch(/\.historial__footer\s*\{[\s\S]*?&\s*\.btn--primary\s*\{[^}]*background-color:\s*var\(--color-accent\);[^}]*color:\s*var\(--color-text\)/);
  });

  test("cada parte de la tarjeta va en su fila", () => {
    const partes = { "historial__card-top": 1, "historial__paciente": 2, "historial__necesidades": 3, "historial__detalles": 4, "historial__footer": 5 };
    for (const [clase, fila] of Object.entries(partes)) {
      const regla = new RegExp("@supports[\\s\\S]*?\\." + clase + "\\s*\\{[^}]*grid-row:\\s*" + fila);
      expect(vista).toMatch(regla);
    }
  });
});
