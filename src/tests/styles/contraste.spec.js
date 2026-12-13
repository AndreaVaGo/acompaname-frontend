import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Comprueba que los colores de texto de la paleta se leen bien sobre los fondos
// donde se usan (WCAG AA: al menos 4,5 a 1 en texto normal)
const variables = readFileSync("src/styles/variables.css", "utf-8");

function color(nombre) {
  const resultado = variables.match(new RegExp("--color-" + nombre + ":\\s*#([0-9a-fA-F]{3,6});"));
  let hex = resultado[1];
  // Los colores de 3 cifras (como #555) se pasan a 6 (#555555)
  if (hex.length === 3) {
    hex = hex.split("").map((cifra) => cifra + cifra).join("");
  }
  return "#" + hex;
}

function luminosidad(hex) {
  const canales = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canales.map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(hexA, hexB) {
  const [clara, oscura] = [luminosidad(hexA), luminosidad(hexB)].sort((a, b) => b - a);
  return (clara + 0.05) / (oscura + 0.05);
}

const FONDOS = ["bg", "white", "accent-bg", "secondary-bg", "neutral-bg", "info-bg", "error-bg"];
const TEXTOS = ["text", "text-muted", "accent-dark", "secondary", "info", "error"];

describe("contraste de la paleta", () => {
  TEXTOS.forEach((texto) => {
    FONDOS.forEach((fondo) => {
      test(`${texto} sobre ${fondo} llega a 4,5`, () => {
        expect(contraste(color(texto), color(fondo))).toBeGreaterThanOrEqual(4.5);
      });
    });
  });

  test("el texto blanco del botón principal llega a 4,5", () => {
    expect(contraste(color("white"), color("accent-dark"))).toBeGreaterThanOrEqual(4.5);
  });

  test("el texto de los botones de colores sólidos llega a 4,5", () => {
    expect(contraste(color("white"), color("secondary"))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(color("white"), color("error"))).toBeGreaterThanOrEqual(4.5);
  });
});
