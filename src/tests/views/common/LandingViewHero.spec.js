import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import LandingView from "../../../views/common/LandingView.vue";

// ACOM-312: la cabecera de la portada, igual que en el prototipo
const archivo = readFileSync("src/views/common/LandingView.vue", "utf-8");

function montarPortada() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

describe("LandingView cabecera", () => {
  test("lleva la etiqueta de la beta gratuita en Asturias", () => {
    expect(montarPortada().find(".landing__badge").text()).toBe("Beta gratuita · Asturias");
  });

  test("las tarjetas de la cabecera no llevan iconos ni emojis", () => {
    const wrapper = montarPortada();

    expect(wrapper.find(".landing__opciones svg").exists()).toBe(false);
    expect(wrapper.find(".landing__opciones").text()).not.toContain("🏥");
    expect(wrapper.find(".landing__opciones").text()).not.toContain("🏠");
  });

  test("la escena de la derecha es decorativa y lleva el logotipo grande", () => {
    const escena = montarPortada().find(".landing__hero-image");

    expect(escena.attributes("aria-hidden")).toBe("true");
    expect(escena.find(".landing__escena-logo svg").exists()).toBe(true);
    expect(escena.findAll("circle")).toHaveLength(2);
  });

  test("las tres etiquetas flotantes no enseñan datos de personas reales", () => {
    const etiquetas = montarPortada().findAll(".landing__flota");

    expect(etiquetas).toHaveLength(3);
    expect(etiquetas[0].text()).toBe("★ Valoraciones con estrellas");
    expect(etiquetas[1].text()).toBe("Disponible hoy");
    expect(etiquetas[2].text()).toBe("✓ Perfil verificado");
  });

  test("la cabecera ya no tiene las burbujas, la animación de pasos ni la tarjeta de solo mirar", () => {
    const wrapper = montarPortada();

    expect(wrapper.find(".landing__burbujas").exists()).toBe(false);
    expect(wrapper.find(".landing__link").exists()).toBe(false);
    // La animación vive en su propia sección "Míralo en acción", no en la cabecera
    expect(wrapper.find('.landing__hero [role="img"]').exists()).toBe(false);
  });

  test("en móviles pequeños la escena se esconde", () => {
    expect(archivo).toMatch(/@media \(max-width: 640px\) \{\s*\.landing__hero-image \{\s*display: none/);
  });

  test("con reducir movimiento las etiquetas no flotan", () => {
    const bloque = archivo.slice(archivo.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(bloque).toContain(".landing__flota");
  });
});
