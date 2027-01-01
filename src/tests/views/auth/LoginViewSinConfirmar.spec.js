import { describe, test, expect, vi, afterEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import { createPinia } from "pinia";
import LoginView from "../../../views/auth/LoginView.vue";
import AuthRepository from "../../../repositories/AuthRepository";

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: "/login", component: LoginView },
    { path: "/olvide-password", component: { template: "<div />" } },
    { path: "/registro", component: { template: "<div />" } },
  ],
});

async function entrarConError(status, detalle) {
  const error = new Error("fallo");
  error.status = status;
  error.detalle = detalle;
  vi.spyOn(AuthRepository.prototype, "login").mockRejectedValue(error);
  const wrapper = mount(LoginView, { global: { plugins: [router, createPinia()] } });
  await wrapper.find("#email").setValue("ana@test.com");
  await wrapper.find("#password").setValue("Segura123!");
  await wrapper.find("form").trigger("submit");
  await flushPromises();
  return wrapper;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("LoginView: correo sin confirmar", () => {
  test("con un 403 EMAIL_NO_VERIFICADO explica qué pasa y enseña el botón de reenviar", async () => {
    const wrapper = await entrarConError(403, "EMAIL_NO_VERIFICADO");

    expect(wrapper.find(".login__error").text()).toContain("no has confirmado tu correo");
    expect(wrapper.text()).toContain("Reenviar el correo");
  });

  test("el botón reenvía el correo a la dirección escrita en el login", async () => {
    const reenviar = vi
      .spyOn(AuthRepository.prototype, "reenviarConfirmacion")
      .mockResolvedValue("Enlace enviado");
    const wrapper = await entrarConError(403, "EMAIL_NO_VERIFICADO");

    await wrapper.find(".reenviar__boton").trigger("click");
    await flushPromises();

    expect(reenviar).toHaveBeenCalledWith("ana@test.com");
  });

  test("con una contraseña incorrecta (401) no enseña el botón de reenviar", async () => {
    const wrapper = await entrarConError(401, "");

    expect(wrapper.text()).not.toContain("Reenviar el correo");
  });

  test("otro 403 distinto no enseña el botón de reenviar", async () => {
    const wrapper = await entrarConError(403, "otra cosa");

    expect(wrapper.text()).not.toContain("Reenviar el correo");
  });
});
