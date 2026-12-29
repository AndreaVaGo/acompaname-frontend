import { describe, test, expect } from "vitest";
import fuente from "../../../views/common/LandingView.vue?raw";

// Las tarjetas de «Cómo funciona» y «Tú eliges con calma» no se reparten nunca en 2 + 1:
// van las tres en una fila o una debajo de otra (jsdom no pinta CSS: se comprueba en el código)
function bloque(selector) {
  const inicio = fuente.indexOf(selector + " {");
  return fuente.slice(inicio, fuente.indexOf("}", inicio));
}

describe("LandingView · rejillas de tarjetas", () => {
  test.each([".landing__steps-grid", ".landing__calma-lista"])(
    "%s tiene tres columnas iguales y no se parte en filas sueltas",
    (selector) => {
      const css = bloque(selector);

      expect(css).toContain("display: grid");
      expect(css).toContain("grid-template-columns: repeat(3, minmax(0, 1fr))");
      expect(css).not.toContain("flex-wrap");
    },
  );

  test("hasta 900px las dos rejillas pasan a una sola columna", () => {
    const tablet = fuente.slice(fuente.indexOf("@media (max-width: 900px)"));

    expect(tablet).toContain(".landing__steps-grid");
    expect(tablet).toContain(".landing__calma-lista");
    expect(tablet.slice(0, 200)).toContain("grid-template-columns: 1fr");
  });
});
