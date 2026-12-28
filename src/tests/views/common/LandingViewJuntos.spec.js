import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// ACOM-312: la franja azul del nombre, como en el prototipo
describe("LandingView franja del nombre", () => {
  test("explica qué significa el nombre", () => {
    const franja = montar().find(".landing__juntos");

    expect(franja.attributes("aria-label")).toBe("Qué significa Xuntinos");
    expect(franja.text()).toContain("Xuntinos");
    expect(franja.text()).toContain("juntitos");
  });

  test("la franja va después de la cabecera y antes de los pasos", () => {
    const html = montar().html();

    expect(html.indexOf("landing__juntos")).toBeGreaterThan(html.indexOf("landing__hero"));
    expect(html.indexOf("landing__juntos")).toBeLessThan(html.indexOf("landing__steps"));
  });

  test("es una franja azul con el texto centrado", () => {
    const bloque = fuente.slice(fuente.indexOf(".landing__juntos {"));

    expect(bloque).toContain("background-color: var(--color-accent-dark)");
    expect(bloque).toContain("text-align: center");
  });
});
