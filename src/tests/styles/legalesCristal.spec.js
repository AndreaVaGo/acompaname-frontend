import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Páginas legales y 404: tarjeta blanca plana, sin cristal, emojis ni degradados
const legales = [
  { nombre: "AvisoLegalView", ruta: "src/views/common/AvisoLegalView.vue" },
  { nombre: "PrivacidadView", ruta: "src/views/common/PrivacidadView.vue" },
  { nombre: "TerminosView", ruta: "src/views/common/TerminosView.vue" },
];

describe.each(legales)("$nombre · diseño", ({ ruta }) => {
  const fuente = readFileSync(ruta, "utf-8");

  test("el texto va en una tarjeta blanca plana, sin cristal ni fondo animado", () => {
    expect(fuente).toContain('<div class="legal">');
    expect(fuente).not.toContain("tarjeta-cristal");
    expect(fuente).not.toContain("pantalla");
    expect(fuente).not.toContain("--borde-tarjeta");

    const inicio = fuente.indexOf(".legal {");
    const bloque = fuente.slice(inicio, fuente.indexOf("& h1", inicio));

    expect(bloque).toContain("background-color: #fff");
    expect(bloque).toContain("border: 1px solid var(--color-border)");
  });

  test("el título va en Fraunces y azul", () => {
    const bloque = fuente.slice(fuente.indexOf("& h1 {"));

    expect(bloque.slice(0, 200)).toContain("font-family: var(--font-display)");
    expect(bloque.slice(0, 200)).toContain("color: var(--color-accent-dark)");
  });
});

describe("NoEncontradoView · diseño", () => {
  const fuente = readFileSync("src/views/common/NoEncontradoView.vue", "utf-8");

  test("ya no usa el fondo animado, la brújula ni el degradado", () => {
    expect(fuente).toContain('class="no-encontrado"');
    expect(fuente).not.toContain("pantalla");
    expect(fuente).not.toContain("brujula");
    expect(fuente).not.toContain("gradient");
    expect(fuente).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });

  test("el 404 y el título van en Fraunces", () => {
    expect(fuente).toContain("font-family: var(--font-display)");
    expect(fuente).toContain("font-weight: 500");
  });
});
