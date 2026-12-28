import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// Estilos de las tarjetas de los pasos (jsdom no pinta CSS: se comprueba en el propio código)
describe("LandingView · tarjetas de los pasos: estilos", () => {
  test("las tarjetas son blancas, con borde fino y esquinas redondeadas", () => {
    const bloque = fuente.slice(fuente.indexOf(".landing__step-card {"));

    expect(bloque).toContain("background-color: var(--color-white)");
    expect(bloque).toContain("border: 1px solid var(--color-border)");
    expect(bloque).toContain("border-radius: 24px");
  });

  test("cada tarjeta lleva su título en h3 y su texto", () => {
    const wrapper = montar();

    for (const tarjeta of wrapper.findAll(".landing__step-card")) {
      expect(tarjeta.find("h3").exists()).toBe(true);
      expect(tarjeta.find("p").text().length).toBeGreaterThan(10);
    }
  });

  test("en el móvil la sección se ajusta", () => {
    expect(fuente).toMatch(/@media \(max-width: 768px\) \{[\s\S]*\.landing__steps \{/);
  });
});
