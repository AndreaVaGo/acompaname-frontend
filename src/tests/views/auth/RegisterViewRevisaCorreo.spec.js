import { describe, test, expect, vi, afterEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import RegisterView from "../../../views/auth/RegisterView.vue";
import AuthRepository from "../../../repositories/AuthRepository";
import RoleRepository from "../../../repositories/RoleRepository";

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: "/registro", component: RegisterView },
    { path: "/login", component: { template: "<div />" } },
    { path: "/terminos", component: { template: "<div />" } },
    { path: "/privacidad", component: { template: "<div />" } },
  ],
});

const PASSWORD_VALIDA = "Segura123!";

async function registrarse() {
  vi.spyOn(RoleRepository.prototype, "getAll").mockResolvedValue([
    { id: 4, name: "FAMILIA" },
    { id: 5, name: "CUIDADOR" },
  ]);
  const wrapper = mount(RegisterView, { global: { plugins: [router] } });
  await flushPromises();
  await wrapper.find("#nombre").setValue("Ana López");
  await wrapper.find("#email").setValue("ana@test.com");
  await wrapper.find("#password").setValue(PASSWORD_VALIDA);
  await wrapper.find("#password-repetida").setValue(PASSWORD_VALIDA);
  await wrapper.find("#telefono").setValue("600111222");
  await wrapper.find("#acepta-terminos").setValue(true);
  await wrapper.find("form").trigger("submit");
  await flushPromises();
  return wrapper;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("RegisterView: revisa tu correo", () => {
  test("tras registrarse enseña 'Revisa tu correo' con la dirección y esconde el formulario", async () => {
    vi.spyOn(AuthRepository.prototype, "register").mockResolvedValue({});

    const wrapper = await registrarse();

    expect(wrapper.find("h1").text()).toBe("Revisa tu correo");
    expect(wrapper.find("[data-testid='revisa-correo']").text()).toContain("ana@test.com");
    expect(wrapper.find("form").exists()).toBe(false);
  });

  test("ofrece reenviar el correo y volver al login", async () => {
    vi.spyOn(AuthRepository.prototype, "register").mockResolvedValue({});

    const wrapper = await registrarse();

    expect(wrapper.text()).toContain("Reenviar el correo");
    expect(wrapper.find("a[href='/login']").exists()).toBe(true);
  });

  test("el botón reenvía el correo a la dirección con la que se registró", async () => {
    vi.spyOn(AuthRepository.prototype, "register").mockResolvedValue({});
    const reenviar = vi
      .spyOn(AuthRepository.prototype, "reenviarConfirmacion")
      .mockResolvedValue("Enlace enviado");
    const wrapper = await registrarse();

    await wrapper.find(".reenviar__boton").trigger("click");
    await flushPromises();

    expect(reenviar).toHaveBeenCalledWith("ana@test.com");
  });

  test("si el registro falla se sigue viendo el formulario", async () => {
    vi.spyOn(AuthRepository.prototype, "register").mockRejectedValue(new Error("mal"));

    const wrapper = await registrarse();

    expect(wrapper.find("h1").text()).toBe("Crear cuenta");
    expect(wrapper.find("form").exists()).toBe(true);
  });
});
