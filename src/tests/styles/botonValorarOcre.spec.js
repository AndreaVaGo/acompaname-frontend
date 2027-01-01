import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Lo que queda por hacer (valorar, pagar) va en ocre, el color de "pendiente".
// La tarjeta es la misma para la familia y para la persona cuidadora.
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
const tarjeta = readFileSync("src/components/SolicitudCard.vue", "utf-8");

describe("Botón de valorar en ocre en las solicitudes", () => {
  test("el botón principal de las acciones es ocre con texto oscuro", () => {
    expect(tarjeta).toMatch(
      /\.solicitudes__acciones\s+\.btn--primary\s*\{[^}]*background-color:\s*var\(--color-accent\);[^}]*color:\s*var\(--color-text\)/,
    );
  });

  test("Marcar como completada, la acción pendiente de la persona cuidadora, también es ocre", () => {
    expect(tarjeta).toMatch(
      /\.solicitudes__completar\s*\{[^}]*background-color:\s*var\(--color-accent\);[^}]*color:\s*var\(--color-text\)/,
    );
  });

  test("Aceptar sigue en azul oscuro", () => {
    expect(tarjeta).toMatch(/\.solicitudes__btn-aceptar\s*\{[^}]*background-color:\s*var\(--color-accent-dark\)/);
  });
});
