import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import LandingView from "../../../views/common/LandingView.vue";

// ACOM-312: la franja del nombre, con el logo que se junta, y el arreglo de la tarjeta en ventanas medianas
const archivo = readFileSync("src/views/common/LandingView.vue", "utf-8");

function montarVista() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

describe("LandingView franja del nombre", () => {
  test("explica qué significa el nombre", () => {
    const franja = montarVista().find(".landing__juntos");

    expect(franja.exists()).toBe(true);
    expect(franja.text()).toContain("Xuntinos");
    expect(franja.text()).toContain("juntitos");
  });

  test("lleva el logo completo, decorativo, con las figuras y las piernas", () => {
    const logo = montarVista().find(".landing__juntos-logo svg");

    expect(logo.exists()).toBe(true);
    expect(logo.attributes("aria-hidden")).toBe("true");
    expect(logo.findAll("circle")).toHaveLength(2);
    expect(logo.findAll("path")).toHaveLength(4);
  });

  test("la franja va después de la cinta y antes de los pasos", () => {
    const html = montarVista().html();

    expect(html.indexOf("landing__juntos")).toBeGreaterThan(html.indexOf("cinta"));
    expect(html.indexOf("landing__juntos")).toBeLessThan(html.indexOf("landing__steps-bloque"));
  });

  test("con reducir movimiento las figuras no se animan", () => {
    expect(archivo).toMatch(/prefers-reduced-motion: reduce\) \{[\s\S]*landing__juntos[\s\S]*animation: none/);
  });

  test("en ventanas medianas el texto y la animación se colocan uno debajo del otro", () => {
    expect(archivo).toContain("@media (min-width: 769px) and (max-width: 1100px)");
  });
});
