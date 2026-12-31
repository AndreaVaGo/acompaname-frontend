import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Un botón bloqueado (por ejemplo "Empiezo el servicio" antes del día del servicio) se ve apagado
describe("base.css · botón deshabilitado", () => {
  const base = readFileSync("src/styles/base.css", "utf-8");

  test("los botones bloqueados se ven apagados y con el cursor de prohibido", () => {
    expect(base).toMatch(/\.btn:disabled\s*\{[^}]*opacity:\s*0\.5/);
    expect(base).toMatch(/\.btn:disabled\s*\{[^}]*cursor:\s*not-allowed/);
  });
});
