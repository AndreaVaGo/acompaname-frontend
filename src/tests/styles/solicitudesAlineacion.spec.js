import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Las tarjetas de solicitudes de una misma fila miden lo mismo y el botón del chat queda alineado abajo.
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
const tarjeta = readFileSync("src/components/SolicitudCard.vue", "utf-8");

describe("Alineación de las tarjetas de solicitudes", () => {
  test("la tarjeta es una columna para poder empujar lo último al fondo", () => {
    expect(tarjeta).toMatch(/\.solicitudes__card\s*\{[^}]*flex-direction:\s*column/);
  });

  test("la fila del chat baja al fondo cuando no hay botones de acción", () => {
    expect(tarjeta).toMatch(/\.solicitudes__chat-fila\s*\{[^}]*margin-top:\s*auto/);
  });

  test("con botones de acción, el chat va justo debajo de ellos", () => {
    expect(tarjeta).toMatch(/\.solicitudes__acciones\s*~\s*\.solicitudes__chat-fila\s*\{\s*margin-top:\s*0/);
    expect(tarjeta).toMatch(/\.solicitudes__acciones\s*\{[^}]*margin-top:\s*auto/);
  });

  test("las dos listas de solicitudes usan una rejilla que estira las tarjetas", () => {
    for (const vista of ["src/views/family/SolicitudesFamiliaView.vue", "src/views/caregiver/SolicitudesCuidadorView.vue"]) {
      const css = readFileSync(vista, "utf-8");
      expect(css).toMatch(/\.solicitudes__grid\s*\{[^}]*display:\s*grid/);
      expect(css).not.toMatch(/\.solicitudes__grid\s*\{[^}]*align-items:\s*start/);
    }
  });
});
