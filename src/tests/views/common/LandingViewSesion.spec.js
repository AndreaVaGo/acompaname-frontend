import { describe, test, expect, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import pinia from "../../../pinia/pinia";
import { useAuthStore } from "../../../stores/auth";
import LandingView from "../../../views/common/LandingView.vue";

function montarVista() {
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  return mount(LandingView, { global: { plugins: [router] } });
}

afterEach(() => {
  useAuthStore(pinia).logout();
});

describe("LandingView según la sesión", () => {
  test("una visita no ve botones sueltos en la cabecera: se registra desde la barra de arriba", () => {
    const wrapper = montarVista();

    expect(wrapper.find(".landing__hero-actions").exists()).toBe(false);
  });

  test("una visita ve las dos tarjetas de la cabecera y la invitación a profesionales", () => {
    const wrapper = montarVista();

    expect(wrapper.findAll(".landing__opcion")).toHaveLength(2);
    expect(wrapper.find(".landing__cta").exists()).toBe(true);
  });

  test.each([
    ["FAMILIA", 1],
    ["CUIDADOR", 2],
    ["ADMIN", 3],
  ])("con sesión de %s tampoco hay botones sueltos: los accesos ya están en la barra", (rol, id) => {
    useAuthStore(pinia).login(id, "usuario@test.com", "token", rol);
    const wrapper = montarVista();

    expect(wrapper.find(".landing__hero-actions").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Registrarme");
    expect(wrapper.text()).not.toContain("Iniciar sesión");
    expect(wrapper.text()).not.toContain("Buscar personas cuidadoras");
    expect(wrapper.text()).not.toContain("Mis solicitudes");
    expect(wrapper.text()).not.toContain("Ir al panel de administración");
  });

  test("con sesión se siguen viendo las dos tarjetas de la cabecera", () => {
    useAuthStore(pinia).login(1, "ana@test.com", "token", "FAMILIA");
    const wrapper = montarVista();

    expect(wrapper.findAll(".landing__opcion")).toHaveLength(2);
  });

  test("con sesión no se enseña la invitación a crear un perfil profesional", () => {
    useAuthStore(pinia).login(1, "ana@test.com", "token", "FAMILIA");
    const wrapper = montarVista();

    expect(wrapper.find(".landing__cta").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Crear mi perfil");
  });
});
