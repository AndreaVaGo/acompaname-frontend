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
  test("hay dos paneles grandes y ya no hay botón para ver todos los tipos", async () => {
    const wrapper = await montar();

    expect(wrapper.findAll(".buscar__panel")).toHaveLength(2);
    expect(wrapper.find("#filtro-tipo-hospitalario").text()).toContain("En el hospital");
    expect(wrapper.find("#filtro-tipo-domicilio").text()).toContain("En casa");
    expect(wrapper.find("#filtro-tipo-todos").exists()).toBe(false);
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

    expect(wrapper.find("#filtro-tipo-domicilio").attributes("aria-pressed")).toBe("false");
    expect(wrapper.find("#filtro-tipo-hospitalario").attributes("aria-pressed")).toBe("false");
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
    expect(wrapper.findAll("#filtro-tipo-todos")).toHaveLength(0);
  });

  test("el título y la frase son los del prototipo y ya no hay enlace para volver al inicio", async () => {
    const wrapper = await montar();

    expect(wrapper.find("h1").text()).toBe("Personas cuidadoras cerca de ti");
    expect(wrapper.find(".buscar__resalte").text()).toBe("cerca de ti");
    expect(wrapper.text()).toContain("Cuéntanos dónde se necesita compañía y te mostramos quién puede ir.");
    expect(wrapper.text()).not.toContain("Volver al inicio");
  });

  test("la barra tiene Ciudad, Solo disponibles hoy y Ver resultados", async () => {
    const wrapper = await montar();
    const barra = wrapper.find(".buscar__barra");

    expect(barra.find("#filtro-ciudad").exists()).toBe(true);
    expect(barra.find("#filtro-disponible").text()).toBe("Solo disponibles hoy");
    expect(barra.find("#buscar-ver-resultados").text()).toBe("Ver resultados");
  });

  test("Solo disponibles hoy es un interruptor con aria-pressed", async () => {
    const wrapper = await montar();

    expect(wrapper.find("#filtro-disponible").attributes("aria-pressed")).toBe("false");
    await wrapper.find("#filtro-disponible").trigger("click");
    expect(wrapper.find("#filtro-disponible").attributes("aria-pressed")).toBe("true");
    await wrapper.find("#filtro-disponible").trigger("click");
    expect(wrapper.find("#filtro-disponible").attributes("aria-pressed")).toBe("false");
  });

  test("el resto de filtros están en el desplegable Más filtros, cerrado al empezar", async () => {
    const wrapper = await montar();
    const mas = wrapper.find("details.buscar__mas");

    expect(mas.attributes("open")).toBeUndefined();
    expect(mas.find("summary").text()).toBe("Más filtros");
    expect(mas.find("#filtro-nombre").exists()).toBe(true);
    expect(mas.find("#cerca-lugar").exists()).toBe(true);
    expect(mas.find("#filtro-fecha-desde").exists()).toBe(true);
    expect(mas.find("#filtro-sexo-mujer").exists()).toBe(true);
    expect(mas.find("#filtro-vehiculo").exists()).toBe(true);
    expect(mas.find("#filtro-valoracion-4").exists()).toBe(true);
    expect(mas.find("#filtro-servicio-compania").exists()).toBe(true);
  });

  test("el recuento dice cuántas personas hay disponibles", async () => {
    const wrapper = await montar();

    expect(wrapper.find("#buscar-resultados").text()).toBe("2 personas disponibles");
  });

  test("con reducir movimiento los paneles no se mueven", () => {
    expect(archivo).toMatch(/prefers-reduced-motion: reduce\) \{[\s\S]*buscar__panel[\s\S]*transition: none/);
  });
});
