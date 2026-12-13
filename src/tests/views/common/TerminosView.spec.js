import { describe, test, expect } from "vitest";
import { EMAIL_CONTACTO } from "../../../utils/contacto";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import TerminosView from "../../../views/common/TerminosView.vue";

function montarVista() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/privacidad", component: { template: "<div />" } },
      { path: "/aviso-legal", component: { template: "<div />" } },
    ],
  });

  return mount(TerminosView, {
    global: {
      plugins: [router],
    },
  });
}

describe("TerminosView", () => {
  test("muestra el título de los términos y condiciones", () => {
    const wrapper = montarVista();

    expect(wrapper.find("h1").text()).toBe("Términos y condiciones de uso");
  });

  test("aclara que es un proyecto personal en beta pública, gratuito y sin publicidad", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("proyecto personal en fase beta pública, gratuito y sin publicidad");
    expect(wrapper.text()).toContain("Andrea Vallina González");
    expect(wrapper.text()).not.toContain("demostración");
    expect(wrapper.text()).not.toContain("simulados");
  });

  test("tiene un contacto para la baja, las dudas y las reclamaciones", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("duda, queja o reclamación");
    expect(wrapper.text()).toContain(EMAIL_CONTACTO);
  });

  test("pide ser mayor de 18 años y dice que se guarda lo que se aceptó", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("mayores de 18 años");
    expect(wrapper.text()).toContain("guardamos la fecha y la versión de lo que aceptaste");
  });

  test("enlaza con la política de privacidad y con el aviso legal", () => {
    const wrapper = montarVista();

    expect(wrapper.find("a[href='/privacidad']").exists()).toBe(true);
    expect(wrapper.find("a[href='/aviso-legal']").exists()).toBe(true);
  });

  test("durante la beta no hay pagos y los acuerdos económicos quedan fuera de la aplicación", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("no hay pagos");
    expect(wrapper.text()).toContain("dentro de la aplicación");
    expect(wrapper.text()).toContain("se hace fuera de la aplicación");
    expect(wrapper.text()).not.toContain("incluye su desplazamiento");
  });

  // ACOM-269: Acompáñame es intermediaria y lo dice sin dudas
  test("dice que Acompáñame es intermediaria y no la empleadora ni quien presta el cuidado", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("actúa únicamente como intermediaria");
    expect(wrapper.text()).toContain("no es la empleadora");
    expect(wrapper.text()).toContain("no presta, dirige ni supervisa el cuidado");
  });

  test("dice que las personas cuidadoras son profesionales independientes y responsables de lo suyo", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("profesionales independientes");
    expect(wrapper.text()).toContain("situación laboral y fiscal");
    expect(wrapper.text()).toContain("sus seguros");
  });

  test("aclara que no es atención sanitaria ni urgencias y manda al 112", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("no presta atención sanitaria");
    expect(wrapper.text()).toContain("llama al 112");
  });

  test("explica qué significa y qué no significa la verificación", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("ha revisado el dato o el documento");
    expect(wrapper.text()).toContain("No es una garantía");
  });

  test("explica la gratuidad de la beta y que se avisará si algún día hay pagos", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("Gratuidad de la beta");
    expect(wrapper.text()).toContain("no cobra ninguna tarifa ni comisión");
    expect(wrapper.text()).toContain("se pedirá de nuevo tu aceptación");
    expect(wrapper.text()).not.toContain("tarifa de servicio del");
  });

  test("explica que no hay reembolsos ni facturas", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("Reembolsos y facturas");
    expect(wrapper.text()).toContain("no hace reembolsos ni emite facturas");
  });

  test("las personas cuidadoras se comprometen a usar los datos de una solicitud solo para el servicio", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("solo para ese servicio");
    expect(wrapper.text()).toContain("no conservarlos cuando");
  });

  test("no responde de lo que ocurra durante un servicio", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("lo que ocurra durante un servicio");
  });

  test("no usa «cuidador» ni «cuidadores» sueltos", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).not.toMatch(/\bcuidadores?\b/i);
  });
});
