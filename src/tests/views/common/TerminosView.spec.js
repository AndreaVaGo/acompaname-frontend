import { describe, test, expect } from "vitest";
import { EMAIL_CONTACTO } from "../../../utils/contacto";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import TerminosView from "../../../views/common/TerminosView.vue";
import {
  PORCENTAJE_TARIFA_SERVICIO,
  TARIFA_EJEMPLO,
} from "../../../utils/tarifaDeServicio";
import { formatearEuros } from "../../../utils/formatearEuros";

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

  test("aclara que es un proyecto de demostración con pagos simulados", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("proyecto formativo y de demostración");
    expect(wrapper.text()).toContain("simulados");
  });

  test("tiene un correo de contacto para la baja", () => {
    const wrapper = montarVista();

    expect(wrapper.find("a[href^='mailto:']").exists()).toBe(true);
  });

  test("enlaza con la política de privacidad y con el aviso legal", () => {
    const wrapper = montarVista();

    expect(wrapper.find("a[href='/privacidad']").exists()).toBe(true);
    expect(wrapper.find("a[href='/aviso-legal']").exists()).toBe(true);
  });

  test("el enlace de contacto usa el correo común", () => {
    const wrapper = montarVista();

    expect(wrapper.find("a[href^='mailto:']").attributes("href")).toBe(
      "mailto:" + EMAIL_CONTACTO,
    );
  });

  test("aclara que la tarifa incluye el desplazamiento", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("incluye su desplazamiento");
    expect(wrapper.text()).toContain("ningún importe aparte");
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

  test("explica lo que gana Acompáñame con el porcentaje y que ahora no se cobra", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("no se cobra ninguna tarifa de servicio");
    expect(wrapper.text()).toContain(`tarifa de servicio del ${PORCENTAJE_TARIFA_SERVICIO} %`);
    expect(wrapper.text()).toContain("Es lo único que gana Acompáñame por cada servicio");
    expect(wrapper.text()).toContain("recibe íntegra la tarifa que fijó");
  });

  test("el ejemplo del desglose suma la tarifa y la tarifa de servicio", () => {
    const wrapper = montarVista();
    const servicio = (TARIFA_EJEMPLO * PORCENTAJE_TARIFA_SERVICIO) / 100;

    expect(wrapper.text()).toContain(
      `la familia paga ${formatearEuros(TARIFA_EJEMPLO + servicio)}`,
    );
    expect(wrapper.text()).toContain(
      `Acompáñame recibe ${formatearEuros(servicio)}`,
    );
  });

  test("explica cancelaciones, reembolsos y quién factura qué", () => {
    const wrapper = montarVista();

    expect(wrapper.text()).toContain("Cancelaciones, reembolsos y facturas");
    expect(wrapper.text()).toContain("derecho de desistimiento");
    expect(wrapper.text()).toContain("La persona cuidadora es quien factura su servicio");
    expect(wrapper.text()).toContain("Acompáñame factura únicamente su tarifa de servicio");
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
