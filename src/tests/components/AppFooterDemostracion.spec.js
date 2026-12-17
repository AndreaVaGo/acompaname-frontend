import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import AppFooter from "../../components/AppFooter.vue";

// ACOM-308: el pie de todas las pantallas recuerda que la web es una demostración
function montarFooter() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/aviso-legal", component: { template: "<div />" } },
      { path: "/privacidad", component: { template: "<div />" } },
      { path: "/terminos", component: { template: "<div />" } },
    ],
  });

  return mount(AppFooter, { global: { plugins: [router] } });
}

describe("AppFooter · aviso de demostración", () => {
  test("muestra el aviso de proyecto de demostración", () => {
    const wrapper = montarFooter();

    expect(wrapper.find('[data-testid="footer-demostracion"]').text()).toBe(
      "Proyecto de demostración: no introduzcas datos reales.",
    );
  });

  test("el aviso no usa la palabra cuidadores", () => {
    const wrapper = montarFooter();

    const texto = wrapper.find('[data-testid="footer-demostracion"]').text();
    expect(texto).not.toMatch(/\bcuidadores?\b/i);
  });

  test("los enlaces legales siguen siendo tres", () => {
    const wrapper = montarFooter();

    expect(wrapper.findAll(".footer__enlace").length).toBe(3);
  });
});
