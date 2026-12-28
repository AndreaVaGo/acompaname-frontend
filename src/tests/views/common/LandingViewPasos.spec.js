import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";

function montar() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

// "Así de sencillo": tres tarjetas fijas en la página, como en el prototipo (sin recorrido al bajar)
describe("LandingView · Así de sencillo", () => {
  test("es una sección con título y una lista de tres pasos", () => {
    const seccion = montar().find("#como");

    expect(seccion.attributes("aria-labelledby")).toBe("como-titulo");
    expect(seccion.find("#como-titulo").text()).toBe("Así de sencillo");
    expect(seccion.find("ol").findAll("li")).toHaveLength(3);
  });

  test("los pasos llevan los textos del prototipo", () => {
    const titulos = montar().findAll(".landing__step-card h3").map((t) => t.text());

    expect(titulos).toEqual(["Cuéntanos qué necesitas", "Elige a la persona", "Acepta y acompaña"]);
  });

  test("el número grande de cada tarjeta es solo decoración", () => {
    const numeros = montar().findAll(".landing__step-numero");

    expect(numeros.map((n) => n.text())).toEqual(["1", "2", "3"]);
    expect(numeros.every((n) => n.attributes("aria-hidden") === "true")).toBe(true);
  });

  test("ya no hay barra de progreso ni bloque que se quede fijo al bajar", () => {
    const wrapper = montar();

    expect(wrapper.find(".landing__progreso").exists()).toBe(false);
    expect(wrapper.find(".landing__steps-bloque").exists()).toBe(false);
  });
});
