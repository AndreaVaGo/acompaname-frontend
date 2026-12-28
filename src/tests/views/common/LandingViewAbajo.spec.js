import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";
import fuente from "../../../views/common/LandingView.vue?raw";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// ACOM-312: «Tú eliges con calma» y el orden de las secciones, como en el prototipo
describe("LandingView parte de abajo", () => {
  test("«Tú eliges con calma» tiene título y tres tarjetas con iconos decorativos", () => {
    const seccion = montar().find(".landing__calma");

    expect(seccion.attributes("aria-labelledby")).toBe("calma-titulo");
    expect(seccion.find("#calma-titulo").text()).toBe("Tú eliges con calma");
    expect(seccion.findAll(".landing__calma-item")).toHaveLength(3);
    expect(seccion.text()).toContain("Perfiles verificados");
    expect(seccion.text()).toContain("Valoraciones con estrellas");
    expect(seccion.findAll(".landing__calma-icono").every((i) => i.attributes("aria-hidden") === "true")).toBe(true);
  });

  test("las secciones van en el orden del prototipo", () => {
    const html = montar().html();
    const orden = ["landing__hero", "landing__juntos", "landing__steps", "landing__calma", "landing__cta"].map((c) =>
      html.indexOf('class="' + c),
    );

    expect(orden.every((posicion) => posicion >= 0)).toBe(true);
    expect([...orden].sort((a, b) => a - b)).toEqual(orden);
  });

  test("«Así de sencillo» y «Tú eliges con calma» aparecen con un fundido al bajar; el resto no se anima así", () => {
    const wrapper = montar();

    expect(wrapper.find(".landing__steps .aparecer").exists()).toBe(true);
    expect(wrapper.find(".landing__calma .aparecer").exists()).toBe(true);
    expect(wrapper.find(".landing__steps .aparecer h2").text()).toBe("Así de sencillo");
    expect(wrapper.find(".landing__hero .aparecer").exists()).toBe(false);
    expect(wrapper.find(".landing__juntos .aparecer").exists()).toBe(false);
  });

  test("ya no hay cinta, divisor ni franja con el logo que se junta", () => {
    const wrapper = montar();

    expect(wrapper.find(".cinta").exists()).toBe(false);
    expect(wrapper.find(".landing__divider").exists()).toBe(false);
    expect(wrapper.find(".landing__juntos-logo").exists()).toBe(false);
  });

  test("el estilo del código ya no menciona lo que se quitó", () => {
    expect(fuente).not.toContain("landing__cta-perfil");
    expect(fuente).not.toContain("landing__steps-bloque");
  });
});
