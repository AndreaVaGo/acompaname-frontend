import { describe, test, expect, vi, afterEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import ConfirmarEmailView from "../../../views/auth/ConfirmarEmailView.vue";
import AuthRepository from "../../../repositories/AuthRepository";

async function montarVista(direccion) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/confirmar-email", component: ConfirmarEmailView },
      { path: "/login", component: { template: "<div />" } },
    ],
  });
  await router.push(direccion);
  await router.isReady();
  const wrapper = mount(ConfirmarEmailView, { global: { plugins: [router] } });
  await flushPromises();
  return wrapper;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ConfirmarEmailView", () => {
  test("con un enlace válido confirma el correo y ofrece iniciar sesión", async () => {
    const confirmar = vi.spyOn(AuthRepository.prototype, "confirmarEmail").mockResolvedValue();

    const wrapper = await montarVista("/confirmar-email?token=abc");

    expect(confirmar).toHaveBeenCalledWith("abc");
    expect(wrapper.text()).toContain("Correo confirmado. Ya puedes iniciar sesión.");
    expect(wrapper.find("a[href='/login']").exists()).toBe(true);
  });

  test("si el enlace no vale enseña el motivo que da el servidor", async () => {
    const error = new Error("mal");
    error.status = 400;
    error.detalle = "El enlace no es válido o ha caducado. Pide uno nuevo.";
    vi.spyOn(AuthRepository.prototype, "confirmarEmail").mockRejectedValue(error);

    const wrapper = await montarVista("/confirmar-email?token=malo");

    expect(wrapper.find("[role='alert']").text()).toBe(
      "El enlace no es válido o ha caducado. Pide uno nuevo.",
    );
    expect(wrapper.text()).not.toContain("Correo confirmado");
  });

  test("sin token en la dirección avisa y no llama al servidor", async () => {
    const confirmar = vi.spyOn(AuthRepository.prototype, "confirmarEmail").mockResolvedValue();

    const wrapper = await montarVista("/confirmar-email");

    expect(confirmar).not.toHaveBeenCalled();
    expect(wrapper.find("[role='alert']").text()).toContain("no está completo");
  });

  test("si falla otra cosa enseña un aviso general", async () => {
    vi.spyOn(AuthRepository.prototype, "confirmarEmail").mockRejectedValue(new Error("red"));

    const wrapper = await montarVista("/confirmar-email?token=abc");

    expect(wrapper.find("[role='alert']").exists()).toBe(true);
  });
});
