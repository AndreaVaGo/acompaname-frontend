import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// El logotipo de las dos personas con el corazón aparece grande en la escena de la cabecera
describe("LandingView · logotipo de la cabecera", () => {
  test("el logotipo es decorativo y tiene las dos figuras y los cuatro trazos", () => {
    const logo = montar().find(".landing__escena-logo svg");

    expect(logo.exists()).toBe(true);
    expect(logo.attributes("aria-hidden")).toBe("true");
    expect(logo.findAll("circle")).toHaveLength(2);
    expect(logo.findAll("path")).toHaveLength(4);
  });

  test("ya no se usa el emoji de la casa en ningún sitio de la portada", () => {
    expect(montar().text()).not.toContain("🏠");
  });

  test("el título de la banda profesional sigue explicando para quién es", () => {
    expect(montar().find(".landing__cta h2").text()).toBe("¿Eres persona cuidadora profesional?");
  });
});
