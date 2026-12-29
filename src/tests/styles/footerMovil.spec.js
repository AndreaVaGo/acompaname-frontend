import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// El pie de página en móvil: enlaces enteros que se acomodan y copyright en dos líneas
const pie = readFileSync("src/components/AppFooter.vue", "utf-8");

describe("Pie de página · móvil", () => {
  test("los enlaces legales no se parten y pasan a otra línea si no caben", () => {
    expect(pie).toMatch(/\.footer__enlaces\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(pie).toMatch(/\.footer__enlace\s*\{[^}]*white-space:\s*nowrap/);
  });

  test("en móvil la autoría va en su propia línea", () => {
    expect(pie).toMatch(/max-width:\s*768px\)[\s\S]*footer-autoria"\]\s*\{\s*display:\s*block/);
  });
});
