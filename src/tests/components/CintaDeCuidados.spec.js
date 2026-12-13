import { describe, test, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { readFileSync } from "node:fs";
import CintaDeCuidados from "../../components/animation/CintaDeCuidados.vue";
import { GRUPOS } from "../../utils/catalogoGrupos";

// Estos tests comprueban los grupos de menores y los antecedentes, que en la beta están
// desactivados: se activa el interruptor solo aquí. Lo que pasa con el interruptor
// apagado se prueba en funcionesBeta.spec.js y SelectorGruposBeta.spec.js.
vi.mock("@/utils/funcionesBeta", async (importOriginal) => ({
  ...(await importOriginal()),
  MENORES_ACTIVOS: true,
}));

const archivo = readFileSync("src/components/animation/CintaDeCuidados.vue", "utf-8");

describe("CintaDeCuidados", () => {
  test("enseña dónde se cuida y todos los grupos de edad", () => {
    const texto = mount(CintaDeCuidados).text();

    expect(texto).toContain("En el hospital");
    expect(texto).toContain("En casa");
    for (const grupo of GRUPOS) {
      expect(texto).toContain(grupo.nombre);
    }
  });

  test("tiene seis listas iguales para que la cinta llene también las pantallas anchas", () => {
    const listas = mount(CintaDeCuidados).findAll("ul");

    expect(listas.length).toBe(6);
    for (const lista of listas) {
      expect(lista.findAll("li").length).toBe(listas[0].findAll("li").length);
    }
  });

  test("solo la primera copia la leen los lectores de pantalla", () => {
    const listas = mount(CintaDeCuidados).findAll("ul");

    expect(listas[0].attributes("aria-hidden")).toBeUndefined();
    for (const copia of listas.slice(1)) {
      expect(copia.attributes("aria-hidden")).toBe("true");
    }
  });

  test("la sección tiene una etiqueta que la describe", () => {
    const seccion = mount(CintaDeCuidados).find("section");

    expect(seccion.attributes("aria-label")).toContain("hospital");
    expect(seccion.attributes("aria-label")).not.toContain("cualquier edad");
  });

  test("se para al pasar el ratón", () => {
    expect(archivo).toContain(".cinta:hover .cinta__pista");
    expect(archivo).toContain("animation-play-state: paused");
  });

  test("con reducir movimiento no se mueve y se oculta la copia", () => {
    const bloque = archivo.slice(archivo.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(bloque).toContain("animation: none");
    expect(bloque).toContain('.cinta__lista[aria-hidden="true"]');
  });
});
