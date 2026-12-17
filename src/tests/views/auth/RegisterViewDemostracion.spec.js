import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import RegisterView from "../../../views/auth/RegisterView.vue";
import RoleRepository from "../../../repositories/RoleRepository";

// ACOM-308: antes de pedir ningún dato, el registro avisa de que la web es una demostración
const router = createRouter({
  history: createWebHistory(),
  routes: [],
});

async function montarVista() {
  vi.spyOn(RoleRepository.prototype, "getAll").mockResolvedValue([
    { id: 4, name: "FAMILIA" },
    { id: 5, name: "CUIDADOR" },
  ]);
  const wrapper = mount(RegisterView, { global: { plugins: [router] } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("RegisterView · aviso de demostración", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("avisa de que es un proyecto de demostración", async () => {
    const wrapper = await montarVista();

    const aviso = wrapper.find('[data-testid="aviso-demostracion"]');
    expect(aviso.exists()).toBe(true);
    expect(aviso.text()).toContain("Proyecto de demostración");
  });

  test("pide no introducir datos reales", async () => {
    const wrapper = await montarVista();

    const aviso = wrapper.find('[data-testid="aviso-demostracion"]');
    expect(aviso.text()).toContain("No introduzcas datos reales");
  });

  test("el aviso aparece antes del formulario", async () => {
    const wrapper = await montarVista();

    const html = wrapper.html();
    expect(html.indexOf('data-testid="aviso-demostracion"')).toBeLessThan(
      html.indexOf("<form"),
    );
  });

  test("el aviso es una nota para los lectores de pantalla", async () => {
    const wrapper = await montarVista();

    expect(wrapper.find('[data-testid="aviso-demostracion"]').attributes("role")).toBe(
      "note",
    );
  });

  test("el aviso no usa la palabra cuidadores", async () => {
    const wrapper = await montarVista();

    const texto = wrapper.find('[data-testid="aviso-demostracion"]').text();
    expect(texto).not.toMatch(/\bcuidadores?\b/i);
  });
});
