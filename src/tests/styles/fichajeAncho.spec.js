import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// El botón de empezar y terminar el servicio mide lo mismo que los otros botones de la tarjeta
describe("FichajeServicio · ancho del botón", () => {
  const fichaje = readFileSync("src/components/FichajeServicio.vue", "utf-8");

  test("el botón ocupa todo el ancho de la tarjeta", () => {
    expect(fichaje).toMatch(/\.fichaje \.btn\s*\{[^}]*align-self:\s*stretch/);
  });

  test("el botón tiene el mismo relleno y texto centrado que los demás", () => {
    expect(fichaje).toMatch(/\.fichaje \.btn\s*\{[^}]*padding:\s*12px/);
    expect(fichaje).toMatch(/\.fichaje \.btn\s*\{[^}]*text-align:\s*center/);
  });
});
