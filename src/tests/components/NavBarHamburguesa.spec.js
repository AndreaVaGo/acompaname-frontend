import { describe, test, expect, beforeEach, afterEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { readFileSync } from "node:fs";
import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import UsuarioRepository from "../../repositories/UsuarioRepository";
import NavBar from "../../components/NavBar.vue";

// En tablet y móvil los enlaces (Inicio, Buscar...) se esconden tras el botón de las tres rayas
const archivo = readFileSync("src/components/NavBar.vue", "utf-8");

async function montar(rol = null) {
  setActivePinia(createPinia());
  vi.spyOn(UsuarioRepository.prototype, "getById").mockResolvedValue({ nombre: "Maria" });
  if (rol) {
    useAuthStore().login(1, "maria@test.com", "token", rol);
  }
  const router = createRouter({ history: createWebHistory(), routes: [] });
  const wrapper = mount(NavBar, {
    attachTo: document.body,
    global: { plugins: [router] },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("NavBar · menú de las tres rayas", () => {
  let wrapper;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    wrapper?.unmount();
    useAuthStore().logout();
  });

  test("quien ha iniciado sesión tiene el botón, cerrado al principio", async () => {
    wrapper = await montar("FAMILIA");

    const boton = wrapper.find(".navbar__hamburguesa");
    expect(boton.exists()).toBe(true);
    expect(boton.attributes("aria-expanded")).toBe("false");
    expect(boton.attributes("aria-label")).toBe("Abrir el menú de navegación");
    expect(wrapper.find(".navbar__enlaces--abierto").exists()).toBe(false);
  });

  test("una visita no tiene el botón: sus dos enlaces se ven siempre", async () => {
    wrapper = await montar();

    expect(wrapper.find(".navbar__hamburguesa").exists()).toBe(false);
    expect(wrapper.find(".navbar--visita").exists()).toBe(true);
  });

  test("al pulsar el botón se abre el panel y avisa a los lectores de pantalla", async () => {
    wrapper = await montar("FAMILIA");

    await wrapper.find(".navbar__hamburguesa").trigger("click");

    const boton = wrapper.find(".navbar__hamburguesa");
    expect(wrapper.find("#navbar-enlaces").classes()).toContain("navbar__enlaces--abierto");
    expect(boton.attributes("aria-expanded")).toBe("true");
    expect(boton.attributes("aria-label")).toBe("Cerrar el menú de navegación");
  });

  test("volver a pulsar el botón cierra el panel", async () => {
    wrapper = await montar("FAMILIA");

    await wrapper.find(".navbar__hamburguesa").trigger("click");
    await wrapper.find(".navbar__hamburguesa").trigger("click");

    expect(wrapper.find(".navbar__enlaces--abierto").exists()).toBe(false);
  });

  test("el panel lleva los enlaces de la familia", async () => {
    wrapper = await montar("FAMILIA");

    const textos = wrapper.findAll("#navbar-enlaces a").map((a) => a.text());

    expect(textos.join(" ")).toContain("Inicio");
    expect(textos.join(" ")).toContain("Buscar");
    expect(textos.join(" ")).toContain("Solicitudes");
    expect(textos.join(" ")).toContain("Historial");
  });

  test("la tecla Escape cierra el panel", async () => {
    wrapper = await montar("FAMILIA");
    await wrapper.find(".navbar__hamburguesa").trigger("click");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find(".navbar__enlaces--abierto").exists()).toBe(false);
  });

  test("un toque fuera de la barra cierra el panel", async () => {
    wrapper = await montar("FAMILIA");
    await wrapper.find(".navbar__hamburguesa").trigger("click");

    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find(".navbar__enlaces--abierto").exists()).toBe(false);
  });

  test("abrir el menú de la cuenta cierra el panel de los enlaces", async () => {
    wrapper = await montar("FAMILIA");
    await wrapper.find(".navbar__hamburguesa").trigger("click");

    await wrapper.find(".navbar__avatar").trigger("click");

    expect(wrapper.find(".navbar__enlaces--abierto").exists()).toBe(false);
    expect(wrapper.find(".navbar__menu").exists()).toBe(true);
  });

  test("al quitar la barra se dejan de escuchar el teclado y los toques", async () => {
    const quitar = vi.spyOn(document, "removeEventListener");
    wrapper = await montar("FAMILIA");

    wrapper.unmount();
    wrapper = null;

    expect(quitar).toHaveBeenCalledWith("click", expect.any(Function));
    expect(quitar).toHaveBeenCalledWith("keydown", expect.any(Function));
  });

  test("el panel es una tarjeta compacta a la derecha, no una banda de lado a lado", () => {
    const tablet = archivo.slice(archivo.indexOf("@media (max-width: 900px)"));

    expect(tablet).toContain("width: min(300px, calc(100% - 40px))");
    expect(tablet).toContain("right: 20px");
    expect(tablet).not.toMatch(/\.navbar__enlaces \{[^}]*left: 0/);
  });

  test("el botón solo se ve hasta 900px y el panel baja bajo la barra", () => {
    const base = archivo.slice(archivo.indexOf(".navbar__hamburguesa {"));
    const tablet = archivo.slice(archivo.indexOf("@media (max-width: 900px)"));

    expect(base.slice(0, 40)).toContain("display: none");
    expect(tablet).toContain(".navbar__hamburguesa {");
    expect(tablet).toContain("top: 100%");
    expect(tablet).toContain("display: none");
  });

  test("el botón y las zonas del panel son lo bastante grandes para el dedo", () => {
    expect(archivo).toMatch(/\.navbar__hamburguesa \{[^}]*width: 44px;[^}]*height: 44px/);
    expect(archivo).toContain("padding: 14px 16px");
  });
});
