import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// ACOM-312: el logotipo de la portada se mueve con suavidad y la escena se inclina con el ratón
describe("LandingView · movimiento de la escena", () => {
  test("cada persona del logotipo está en su grupo para poder moverla", () => {
    const logo = montar().find(".landing__escena-logo svg");

    expect(logo.find(".logo-x__azul").exists()).toBe(true);
    expect(logo.find(".logo-x__ocre").exists()).toBe(true);
  });

  test("las dos personas se inclinan una hacia la otra", () => {
    expect(fuente).toContain("@keyframes abrazo-azul");
    expect(fuente).toContain("@keyframes abrazo-ocre");
  });

  test("al mover el ratón por la escena se inclina, y al salir vuelve a su sitio", async () => {
    const wrapper = montar();
    const escena = wrapper.find(".landing__escena");

    await wrapper.find(".landing__hero-image").trigger("pointermove", {
      clientX: 100,
      clientY: 100,
      pointerType: "mouse",
    });
    const giroX = escena.element.style.getPropertyValue("--giro-x");
    expect(giroX).not.toBe("");

    await wrapper.find(".landing__hero-image").trigger("pointerleave");
    expect(escena.element.style.getPropertyValue("--giro-x")).toBe("0deg");
    expect(escena.element.style.getPropertyValue("--giro-y")).toBe("0deg");
  });

  test("con el dedo no se inclina", async () => {
    const wrapper = montar();

    await wrapper.find(".landing__hero-image").trigger("pointermove", {
      clientX: 100,
      clientY: 100,
      pointerType: "touch",
    });

    expect(wrapper.find(".landing__escena").element.style.getPropertyValue("--giro-x")).toBe("");
  });

  test("con menos movimiento la escena y el logotipo se quedan quietos", () => {
    const bloque = fuente.slice(fuente.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(bloque).toContain(".landing__escena-logo");
    expect(bloque).toContain(".landing__escena {");
    expect(bloque.slice(0, 900)).toContain("transform: none");
  });
});
