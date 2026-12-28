import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// La banda azul "¿Eres persona cuidadora profesional?", como en el prototipo
describe("LandingView · banda para profesionales", () => {
  test("lleva el título y el texto del prototipo", () => {
    const banda = montar().find("#profesionales");

    expect(banda.find("h2").text()).toBe("¿Eres persona cuidadora profesional?");
    expect(banda.text()).toContain("Crea tu perfil gratis, di cuándo estás disponible");
  });

  test("el botón lleva al registro como persona cuidadora", () => {
    const enlace = montar().find(".landing__cta-boton");

    expect(enlace.attributes("href")).toBe("/registro?rol=cuidador");
    expect(enlace.text()).toBe("Crear mi perfil");
  });

  test("el botón es el único enlace de la banda", () => {
    expect(montar().findAll(".landing__cta a")).toHaveLength(1);
  });

  test("ya no lleva vista previa de perfil ni lista de ventajas", () => {
    const wrapper = montar();

    expect(wrapper.find(".landing__cta-vista").exists()).toBe(false);
    expect(wrapper.find(".landing__cta-ventajas").exists()).toBe(false);
  });

  test("es una banda azul con el botón ocre", () => {
    const bloque = fuente.slice(fuente.indexOf(".landing__cta {"));

    expect(bloque).toContain("background-color: var(--color-accent-dark)");
    expect(bloque).toContain("background-color: var(--color-accent)");
  });

  test("en el móvil la banda ocupa casi todo el ancho", () => {
    expect(fuente).toMatch(/@media \(max-width: 768px\) \{[\s\S]*\.landing__cta \{\s*width: calc\(100% - 40px\)/);
  });
});
