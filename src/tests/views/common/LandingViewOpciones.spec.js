import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import LandingView from "../../../views/common/LandingView.vue";
import BuscarView from "../../../views/family/BuscarView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import VerificacionRepository from "../../../repositories/VerificacionRepository";
import { vi } from "vitest";

// ACOM-312: tarjetas "En el hospital" y "En casa" en la portada, que llevan a Buscar con el tipo elegido
const archivo = readFileSync("src/views/common/LandingView.vue", "utf-8");

function montarPortada() {
  const router = createRouter({ history: createWebHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

describe("LandingView tarjetas de tipo de cuidado", () => {
  test("hay dos tarjetas que llevan a la búsqueda con el tipo elegido", () => {
    const tarjetas = montarPortada().findAll(".landing__opcion");

    expect(tarjetas).toHaveLength(2);
    expect(tarjetas[0].text()).toContain("En el hospital");
    expect(tarjetas[0].attributes("href")).toBe("/buscar?tipo=hospitalario");
    expect(tarjetas[1].text()).toContain("En casa");
    expect(tarjetas[1].attributes("href")).toBe("/buscar?tipo=domicilio");
  });

  test("la del hospital es azul y la de casa ocre, como en el prototipo", () => {
    const tarjetas = montarPortada().findAll(".landing__opcion");

    expect(tarjetas[0].classes()).toContain("landing__opcion--azul");
    expect(tarjetas[1].classes()).toContain("landing__opcion--ocre");
  });

  test("van en una navegación que se nombra con la pregunta de la cabecera", () => {
    const wrapper = montarPortada();
    const nav = wrapper.find(".landing__opciones");

    expect(nav.element.tagName).toBe("NAV");
    expect(nav.attributes("aria-labelledby")).toBe("landing-pregunta");
    expect(wrapper.find("#landing-pregunta").text()).toBe("¿Dónde necesitas el acompañamiento?");
  });

  test("con reducir movimiento las tarjetas no se mueven", () => {
    const bloque = archivo.slice(archivo.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(bloque).toContain(".landing__opcion:hover");
  });
});

describe("BuscarView con el tipo en la dirección", () => {
  async function montarBuscar(tipo) {
    vi.spyOn(CuidadorRepository.prototype, "getAll").mockResolvedValue([
      { id: 1, usuarioNombre: "Pepe", tipoCuidado: "hospitalario", disponibleAhora: true },
      { id: 2, usuarioNombre: "Ana", tipoCuidado: "domicilio", disponibleAhora: true },
    ]);
    vi.spyOn(VerificacionRepository.prototype, "getPublicas").mockResolvedValue([]);
    const router = createRouter({
      history: createWebHistory(),
      routes: [{ path: "/buscar", component: BuscarView }],
    });
    await router.push(tipo ? `/buscar?tipo=${tipo}` : "/buscar");
    await router.isReady();
    const wrapper = mount(BuscarView, { global: { plugins: [router] } });
    await new Promise((resolve) => setTimeout(resolve, 0));
    return wrapper;
  }

  test("con tipo=hospitalario llega con ese panel elegido", async () => {
    const wrapper = await montarBuscar("hospitalario");

    expect(wrapper.find("#filtro-tipo-hospitalario").attributes("aria-pressed")).toBe("true");
    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).not.toContain("Ana");
  });

  test("con tipo=domicilio llega con el panel de casa elegido", async () => {
    const wrapper = await montarBuscar("domicilio");

    expect(wrapper.find("#filtro-tipo-domicilio").attributes("aria-pressed")).toBe("true");
    expect(wrapper.text()).not.toContain("Pepe");
  });

  test("sin tipo, o con un tipo desconocido, se ven todos", async () => {
    const sinTipo = await montarBuscar();
    const raro = await montarBuscar("otra-cosa");

    for (const wrapper of [sinTipo, raro]) {
      expect(wrapper.find("#filtro-tipo-hospitalario").attributes("aria-pressed")).toBe("false");
      expect(wrapper.find("#filtro-tipo-domicilio").attributes("aria-pressed")).toBe("false");
    }
  });
});
