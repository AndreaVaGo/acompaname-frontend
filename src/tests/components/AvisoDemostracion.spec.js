import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import { createPinia } from "pinia";
import AvisoDemostracion from "../../components/AvisoDemostracion.vue";
import { useAuthStore } from "../../stores/auth";

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: "/", component: { template: "<div />" } }],
});

function montarAviso(iniciarSesion) {
  const pinia = createPinia();
  const wrapper = mount(AvisoDemostracion, { global: { plugins: [router, pinia] } });
  const store = useAuthStore(pinia);
  if (iniciarSesion) {
    iniciarSesion(store);
  }
  return { wrapper, store };
}

// ACOM-310: franja que avisa de que se está en una cuenta de demostración y deja salir
describe("AvisoDemostracion", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  test("sin sesión iniciada no se muestra", () => {
    const { wrapper } = montarAviso();

    expect(wrapper.find('[data-testid="aviso-demo"]').exists()).toBe(false);
  });

  test("con una cuenta normal no se muestra", async () => {
    const { wrapper } = montarAviso((store) => store.login(5, "ana@test.com", "t", "FAMILIA"));
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[data-testid="aviso-demo"]').exists()).toBe(false);
  });

  test("con una cuenta de demostración se muestra y explica sus límites", async () => {
    const { wrapper } = montarAviso((store) =>
      store.login(5, "familia@demo.invalid", "t", "FAMILIA", true),
    );
    await wrapper.vm.$nextTick();

    const texto = wrapper.find('[data-testid="aviso-demo"]').text();
    expect(texto).toContain("Cuenta de demostración");
    expect(texto).toContain("se reinicia cada noche");
    expect(texto).toContain("limitadas");
  });

  test("es accesible: tiene nombre y el botón no envía formularios", async () => {
    const { wrapper } = montarAviso((store) =>
      store.login(5, "familia@demo.invalid", "t", "FAMILIA", true),
    );
    await wrapper.vm.$nextTick();

    expect(wrapper.find("aside").attributes("aria-label")).toBe("Cuenta de demostración");
    const boton = wrapper.find('[data-testid="aviso-demo-salir"]');
    expect(boton.text()).toBe("Salir de la demostración");
    expect(boton.attributes("type")).toBe("button");
  });

  test("salir cierra la sesión y lleva a la portada", async () => {
    const push = vi.spyOn(router, "push").mockResolvedValue();
    const { wrapper, store } = montarAviso((s) =>
      s.login(5, "familia@demo.invalid", "t", "FAMILIA", true),
    );
    await wrapper.vm.$nextTick();

    await wrapper.find('[data-testid="aviso-demo-salir"]').trigger("click");

    expect(store.estaAutenticado).toBe(false);
    expect(store.esDemo).toBe(false);
    expect(sessionStorage.getItem("token")).toBeNull();
    expect(push).toHaveBeenCalledWith("/");
    expect(wrapper.find('[data-testid="aviso-demo"]').exists()).toBe(false);
  });
});
