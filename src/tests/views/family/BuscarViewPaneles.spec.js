import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import BuscarView from "../../../views/family/BuscarView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import VerificacionRepository from "../../../repositories/VerificacionRepository";

// ACOM-312: el tipo de cuidado se elige con dos paneles grandes, "En el hospital" y "En casa"
const archivo = readFileSync("src/views/family/BuscarView.vue", "utf-8");
const router = createRouter({ history: createWebHistory(), routes: [] });

afterEach(() => {
  vi.restoreAllMocks();
});

async function montar() {
  vi.spyOn(CuidadorRepository.prototype, "getAll").mockResolvedValue([
    { id: 1, usuarioNombre: "Pepe", tipoCuidado: "hospitalario", disponible: true },
    { id: 2, usuarioNombre: "Ana", tipoCuidado: "domicilio", disponible: true },
  ]);
  vi.spyOn(VerificacionRepository.prototype, "getPublicas").mockResolvedValue([]);
  const wrapper = mount(BuscarView, { global: { plugins: [router] } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("BuscarView paneles de tipo de cuidado", () => {
  test("hay dos paneles grandes y un botón para ver todos los tipos", async () => {
    const wrapper = await montar();

    expect(wrapper.findAll(".buscar__panel")).toHaveLength(2);
    expect(wrapper.find("#filtro-tipo-hospitalario").text()).toContain("En el hospital");
    expect(wrapper.find("#filtro-tipo-domicilio").text()).toContain("En casa");
    expect(wrapper.find("#filtro-tipo-todos").text()).toBe("Ver todos los tipos");
  });

  test("al pulsar un panel queda marcado y deja solo ese tipo", async () => {
    const wrapper = await montar();

    await wrapper.find("#filtro-tipo-hospitalario").trigger("click");

    expect(wrapper.find("#filtro-tipo-hospitalario").attributes("aria-pressed")).toBe("true");
    expect(wrapper.find("#filtro-tipo-domicilio").attributes("aria-pressed")).toBe("false");
    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).not.toContain("Ana");
  });

  test("pulsar otra vez el mismo panel vuelve a mostrar todos", async () => {
    const wrapper = await montar();

    await wrapper.find("#filtro-tipo-domicilio").trigger("click");
    await wrapper.find("#filtro-tipo-domicilio").trigger("click");

    expect(wrapper.find("#filtro-tipo-todos").attributes("aria-pressed")).toBe("true");
    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).toContain("Ana");
  });

  test("los paneles son botones agrupados y con nombre para los lectores de pantalla", async () => {
    const wrapper = await montar();
    const grupo = wrapper.find(".buscar__paneles");

    expect(grupo.attributes("role")).toBe("group");
    expect(grupo.attributes("aria-labelledby")).toBe("buscar-paneles-titulo");
    expect(wrapper.find("#buscar-paneles-titulo").exists()).toBe(true);
    expect(wrapper.findAll(".buscar__panel").every((panel) => panel.element.tagName === "BUTTON")).toBe(true);
  });

  test("ya no existe el grupo de botones pequeños de tipo de cuidado", async () => {
    const wrapper = await montar();

    expect(wrapper.text()).not.toContain("Tipo de cuidado");
    expect(wrapper.findAll("#filtro-tipo-todos")).toHaveLength(1);
  });

  test("con reducir movimiento los paneles no se mueven", () => {
    expect(archivo).toMatch(/prefers-reduced-motion: reduce\) \{[\s\S]*buscar__panel[\s\S]*transition: none/);
  });
});
