import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import LandingView from "../../../views/common/LandingView.vue";

// Monta la página de inicio con un router vacío, porque solo hace falta para los enlaces
function montarVista() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [],
  });

  return mount(LandingView, {
    global: {
      plugins: [router],
    },
  });
}

describe("LandingView", () => {
  test("muestra el título principal", () => {
    const wrapper = montarVista();

    expect(wrapper.find("h1").text()).toContain(
      "Compañía de confianza",
    );
  });

  test("explica que es para personas adultas, sin hablar de cualquier edad", () => {
    const wrapper = montarVista();
    const texto = wrapper.find(".landing__hero-text").text();

    // En la beta solo hay servicio para personas adultas
    expect(texto).toContain("personas adultas");
    expect(texto).not.toContain("sea cual sea su edad");
  });

  test("permite ver las personas cuidadoras sin registrarse", () => {
    const wrapper = montarVista();

    const enlaces = wrapper.findAll("a").map((a) => a.attributes("href"));
    expect(enlaces).toContain("/buscar?tipo=hospitalario");
    expect(enlaces).toContain("/buscar?tipo=domicilio");
  });

  test("explica los tres pasos para usar la aplicación", () => {
    const wrapper = montarVista();

    expect(wrapper.findAll(".landing__step-card")).toHaveLength(3);
  });

  test("invita a las personas cuidadoras a crear su perfil", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("Crear mi perfil");
  });

  test("el botón para profesionales abre el registro con el rol cuidador", () => {
    const wrapper = montarVista();

    const enlaces = wrapper.findAll("a").map((a) => a.attributes("href"));
    expect(enlaces).toContain("/registro?rol=cuidador");
  });
});