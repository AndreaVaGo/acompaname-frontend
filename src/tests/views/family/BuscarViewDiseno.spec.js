import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Diseño de la búsqueda: tarjetas sencillas como en el prototipo, fondo liso y filtros en un desplegable
const archivo = readFileSync("src/views/family/BuscarView.vue", "utf-8");

describe("BuscarView · diseño de tarjetas", () => {
  test("las tarjetas van de dos en dos y pasan a una sola columna en pantallas pequeñas", () => {
    const rejilla = archivo.slice(archivo.indexOf(".buscar__grid {"));

    expect(rejilla.slice(0, 160)).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
    expect(archivo).toContain("@media (max-width: 900px)");
  });

  test("la tarjeta es blanca y lisa, sin cristal, sin foco del ratón y sin entrada animada", () => {
    expect(archivo).not.toContain("backdrop-filter");
    expect(archivo).not.toContain("moverFoco");
    expect(archivo).not.toContain(".buscar__card::after");
    expect(archivo).not.toContain("buscar-entra");
  });

  test("el botón de la tarjeta es un enlace con borde azul", () => {
    expect(archivo).toContain('class="buscar__card-boton"');
    expect(archivo).toContain(".buscar__card-boton {");
  });

  test("el fondo es liso, como en el prototipo, sin manchas ni degradado animado", () => {
    expect(archivo).not.toContain(".buscar::before");
    expect(archivo).not.toContain("buscar-degradado");
    expect(archivo).not.toContain("buscar__volver");
  });

  test("los filtros de más van en un desplegable llamado Más filtros", () => {
    expect(archivo).toContain('<details class="buscar__mas">');
    expect(archivo).toContain("<summary>Más filtros</summary>");
  });
});
