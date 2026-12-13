import { describe, test, expect } from "vitest";
import { EMAIL_CONTACTO } from "../../../utils/contacto";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import AvisoLegalView from "../../../views/common/AvisoLegalView.vue";

function montarVista() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: "/privacidad", component: { template: "<div />" } }],
  });

  return mount(AvisoLegalView, {
    global: {
      plugins: [router],
    },
  });
}

describe("AvisoLegalView", () => {
  test("muestra el título del aviso legal", () => {
    const wrapper = montarVista();

    expect(wrapper.find("h1").text()).toBe("Aviso legal");
  });

  test("identifica al titular y su contacto", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("Andrea Vallina González");
    expect(wrapper.text()).toContain(EMAIL_CONTACTO);
  });

  test("describe el servicio para personas adultas con lenguaje inclusivo", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("personas adultas, mayores, enfermas o dependientes");
    expect(wrapper.text()).not.toContain("de cualquier edad");
    expect(wrapper.text()).not.toContain("cuidadores de personas mayores");
  });

  test("no usa «cuidador» ni «cuidadores» sueltos", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).not.toMatch(/\bcuidadores?\b/i);
  });

  test("aclara que es un proyecto personal gratuito, sin publicidad ni actividad económica", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("proyecto personal");
    expect(wrapper.text()).toContain("No desarrolla ninguna actividad económica");
    expect(wrapper.text()).toContain("no incluye publicidad");
    expect(wrapper.text()).toContain("beta pública y gratuita");
    expect(wrapper.text()).not.toContain("demostración");
    expect(wrapper.text()).not.toContain("simulados");
    expect(wrapper.text()).not.toContain("datos de prueba");
  });

  test("reserva el uso a personas mayores de 18 años", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("reservado a personas mayores de 18 años");
  });

  test("indica dónde enviar dudas, quejas o reclamaciones", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("dudas, quejas o reclamaciones");
  });

  test("enlaza con la política de privacidad", () => {
    const wrapper = montarVista();

    expect(wrapper.find("a[href='/privacidad']").exists()).toBe(true);
  });

  test("el contacto usa el correo común", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain(EMAIL_CONTACTO);
  });

  // ACOM-269
  test("dice que Acompáñame es intermediaria y no la empleadora", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("actúa solo como intermediaria");
    expect(wrapper.text()).toContain("no es la empleadora");
  });
});