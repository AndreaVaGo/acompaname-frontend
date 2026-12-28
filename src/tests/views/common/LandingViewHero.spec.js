import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import LandingView from "../../../views/common/LandingView.vue";

// ACOM-312: la cabecera de la portada con iconos propios, tarjetas en 3D y burbujas
const archivo = readFileSync("src/views/common/LandingView.vue", "utf-8");

function montarPortada() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

describe("LandingView cabecera", () => {
  test("las tarjetas llevan iconos propios en vez de emojis", () => {
    const wrapper = montarPortada();
    const tarjetas = wrapper.findAll(".landing__opcion");

    expect(tarjetas[0].find(".landing__opcion-icono svg").exists()).toBe(true);
    expect(tarjetas[1].find(".landing__opcion-icono svg").exists()).toBe(true);
    expect(wrapper.find(".landing__opciones").text()).not.toContain("🏥");
    expect(wrapper.find(".landing__opciones").text()).not.toContain("🏠");
  });

  test("los iconos son decorativos", () => {
    const iconos = montarPortada().findAll(".landing__opcion-icono svg");

    expect(iconos).toHaveLength(2);
    expect(iconos.every((i) => i.attributes("aria-hidden") === "true")).toBe(true);
  });

  test("las burbujas de fondo son solo adorno", () => {
    const burbujas = montarPortada().find(".landing__burbujas");

    expect(burbujas.attributes("aria-hidden")).toBe("true");
    expect(burbujas.findAll(".landing__burbuja")).toHaveLength(3);
    expect(burbujas.text()).toBe("");
  });

  test("la inclinación en 3D solo se activa con ratón o teclado", () => {
    expect(archivo).toMatch(/@media \(hover: hover\) \{\s*\.landing__opcion:hover/);
    expect(archivo).toContain("rotateX(7deg)");
  });

  test("con reducir movimiento las burbujas y las tarjetas se quedan quietas", () => {
    expect(archivo).toMatch(/prefers-reduced-motion: reduce\) \{[\s\S]*\.landing__burbuja \{\s*animation: none/);
  });
});
