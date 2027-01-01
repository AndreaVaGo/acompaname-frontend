import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// En Buscar, la acción principal y el filtro activo van en ocre; el resto de la pantalla sigue en azul.
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
const buscar = readFileSync("src/views/family/BuscarView.vue", "utf-8");

describe("Ocre en la pantalla Buscar", () => {
  test("«Ver resultados» es ocre con texto azul oscuro", () => {
    expect(buscar).toMatch(
      /\.buscar__ver\s*\{[^}]*color:\s*var\(--color-text\);[^}]*background-color:\s*var\(--color-accent\)/,
    );
  });

  test("el filtro «Solo disponibles hoy» es ocre cuando está activo", () => {
    expect(buscar).toMatch(
      /\.buscar__pastilla--activa\s*\{[^}]*background-color:\s*var\(--color-accent\);[^}]*border-color:\s*var\(--color-accent\)/,
    );
  });

  test("apagado, el filtro se queda blanco con borde azul oscuro", () => {
    expect(buscar).toMatch(
      /\.buscar__pastilla\s*\{[^}]*background-color:\s*var\(--color-white\);[^}]*border:\s*2px solid var\(--color-accent-dark\)/,
    );
  });
});
