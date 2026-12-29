import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Ajustes de Buscar tras la revisión visual
const vista = readFileSync("src/views/family/BuscarView.vue", "utf-8");

describe("Buscar · ajustes de la revisión", () => {
  test("la descripción de los paneles tiene un tamaño de letra legible", () => {
    expect(vista).toMatch(/\.buscar__panel-texto\s*\{[^}]*font-size:\s*0\.95rem/);
  });

  test("el botón de cada tarjeta queda abajo para que se alineen", () => {
    expect(vista).toMatch(/\.buscar__card-footer\s*\{[^}]*margin-top:\s*auto/);
  });

  test("la tarjeta que queda sola en la última fila se centra en pantallas anchas", () => {
    expect(vista).toMatch(/min-width:\s*901px\)\s*\{\s*\.buscar__grid > :last-child:nth-child\(odd\)\s*\{[^}]*justify-self:\s*center/);
  });

  test("el texto del panel de domicilio no usa la palabra «ratos»", () => {
    expect(vista).not.toContain("Ratos en el domicilio");
  });
});
