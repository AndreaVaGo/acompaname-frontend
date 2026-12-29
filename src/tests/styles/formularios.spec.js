import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Diseño de los formularios y de las tarjetas de solicitudes
const base = readFileSync("src/styles/base.css", "utf-8");
const tarjeta = readFileSync("src/components/SolicitudCard.vue", "utf-8");

describe("formularios · diseño", () => {
  test("los campos cambian de borde con suavidad al enfocar y al pasar el ratón", () => {
    expect(base).toContain("border-color var(--dur-fast) var(--ease-out)");
    expect(base).toContain("select:hover");
    expect(base).toContain("border-color: var(--color-text-muted)");
  });

  test("las casillas y los círculos usan el verde de la marca", () => {
    expect(base).toContain("accent-color: var(--color-secondary)");
  });
});

describe("SolicitudCard · diseño", () => {
  test("la tarjeta es blanca y lisa, sin cristal", () => {
    expect(tarjeta).toContain('class="solicitudes__card"');
    expect(tarjeta).not.toContain("tarjeta-cristal");
    expect(tarjeta).toContain("background-color: var(--color-white)");
  });

  test("la línea de arriba cambia según el estado de la solicitud", () => {
    expect(tarjeta).toContain("border-top-color: var(--color-accent)");
    expect(tarjeta).toContain("border-top-color: var(--color-secondary)");
    expect(tarjeta).toContain("border-top-color: var(--color-info)");
  });
});

describe("SolicitudCard · botón del chat", () => {
  test("el botón del chat usa el verde de la paleta y cambia al pasar el ratón", () => {
    expect(tarjeta).toContain(".solicitudes__chat-fila");
    expect(tarjeta).toContain("background-color: var(--color-secondary-bg)");
    expect(tarjeta).toContain("& .btn:hover");
  });
});
