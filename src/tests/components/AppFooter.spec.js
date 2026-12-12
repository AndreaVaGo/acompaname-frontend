import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import AppFooter from "../../components/AppFooter.vue";

// El footer lleva enlaces (RouterLink), así que necesita un router para montarse
function montarFooter() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/aviso-legal", component: { template: "<div />" } },
      { path: "/privacidad", component: { template: "<div />" } },
      { path: "/terminos", component: { template: "<div />" } },
    ],
  });

  return mount(AppFooter, {
    global: {
      plugins: [router],
    },
  });
}

describe("AppFooter", () => {
  test("muestra el nombre de la aplicación", () => {
    const wrapper = montarFooter();

    expect(wrapper.find(".footer__logo-text").text()).toBe("Acompáñame");
  });

  test("muestra el texto de copyright", () => {
    const wrapper = montarFooter();

    expect(wrapper.find(".footer__text").text()).toContain("© 2026 Acompáñame");
  });

  test("muestra quién ha diseñado y desarrollado la web", () => {
    const wrapper = montarFooter();

    expect(wrapper.find('[data-testid="footer-autoria"]').text()).toBe(
      "Diseñada y desarrollada por Andrea Vallina González",
    );
  });

  test("tiene un enlace al aviso legal", () => {
    const wrapper = montarFooter();

    const enlaces = wrapper.findAll(".footer__enlace");
    expect(enlaces[0].text()).toBe("Aviso legal");
    expect(enlaces[0].attributes("href")).toBe("/aviso-legal");
  });

  test("tiene un enlace a la política de privacidad", () => {
    const wrapper = montarFooter();

    const enlaces = wrapper.findAll(".footer__enlace");
    expect(enlaces[1].text()).toBe("Política de privacidad");
    expect(enlaces[1].attributes("href")).toBe("/privacidad");
  });

  test("tiene un enlace a los términos y condiciones", () => {
    const wrapper = montarFooter();

    const enlaces = wrapper.findAll(".footer__enlace");
    expect(enlaces[2].text()).toBe("Términos y condiciones");
    expect(enlaces[2].attributes("href")).toBe("/terminos");
  });

  test("no tiene enlace a GitHub", () => {
    const wrapper = montarFooter();

    expect(wrapper.find(".footer__github").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("AndreaVaGo");
  });
});