import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";
import TusDatosCuenta from "../../components/TusDatosCuenta.vue";
import UsuarioRepository from "../../repositories/UsuarioRepository";
import { useAuthStore } from "../../stores/auth";

const router = createRouter({ history: createWebHistory(), routes: [] });

function montar(rol = "CUIDADOR") {
  const pinia = createPinia();
  const wrapper = mount(TusDatosCuenta, { global: { plugins: [pinia, router] } });
  const authStore = useAuthStore(pinia);
  authStore.login(1, "ana@test.com", "token-de-prueba", rol);
  return { wrapper, authStore };
}

function esperar() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe("TusDatosCuenta", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  // ACOM-267
  test("descargar mis datos pide los datos y guarda un archivo json", async () => {
    const espia = vi
      .spyOn(UsuarioRepository.prototype, "descargarMisDatos")
      .mockResolvedValue({ cuenta: { nombre: "Ana" } });
    globalThis.URL.createObjectURL = vi.fn(() => "blob:falso");
    globalThis.URL.revokeObjectURL = vi.fn();
    const clic = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const { wrapper } = montar();

    await wrapper.find("#descargar-datos").trigger("click");
    await esperar();

    expect(espia).toHaveBeenCalledWith(1);
    expect(clic).toHaveBeenCalledTimes(1);
    expect(globalThis.URL.revokeObjectURL).toHaveBeenCalledWith("blob:falso");
    expect(wrapper.text()).toContain("Archivo descargado.");
  });

  test("si falla la descarga enseña el error y no crea ningún archivo", async () => {
    vi.spyOn(UsuarioRepository.prototype, "descargarMisDatos").mockRejectedValue(
      new Error("Error al descargar tus datos")
    );
    globalThis.URL.createObjectURL = vi.fn();
    const { wrapper } = montar();

    await wrapper.find("#descargar-datos").trigger("click");
    await esperar();

    expect(wrapper.text()).toContain("No se pudieron descargar tus datos");
    expect(globalThis.URL.createObjectURL).not.toHaveBeenCalled();
  });

  test("enlaza a la política de privacidad", () => {
    const { wrapper } = montar();

    expect(wrapper.find('a[href="/privacidad"]').exists()).toBe(true);
  });

  test("antes de eliminar la cuenta pide confirmar y se puede cancelar", async () => {
    const eliminar = vi.spyOn(UsuarioRepository.prototype, "eliminar").mockResolvedValue();
    const { wrapper } = montar();

    await wrapper.find("#eliminar-cuenta").trigger("click");
    expect(wrapper.text()).toContain("Esta acción no se puede deshacer");
    expect(eliminar).not.toHaveBeenCalled();

    await wrapper.find("#cancelar-eliminar-cuenta").trigger("click");
    expect(wrapper.find("#eliminar-cuenta").exists()).toBe(true);
    expect(eliminar).not.toHaveBeenCalled();
  });

  test("una persona cuidadora puede eliminar su cuenta y se cierra la sesión", async () => {
    const eliminar = vi.spyOn(UsuarioRepository.prototype, "eliminar").mockResolvedValue();
    const { wrapper, authStore } = montar("CUIDADOR");

    await wrapper.find("#eliminar-cuenta").trigger("click");
    await wrapper.find("#confirmar-eliminar-cuenta").trigger("click");
    await esperar();

    expect(eliminar).toHaveBeenCalledWith(1);
    expect(authStore.token).toBeFalsy();
  });

  test("si el servidor no deja eliminar la cuenta enseña el motivo y no cierra la sesión", async () => {
    const errorProhibido = new Error("fallo");
    errorProhibido.status = 403;
    vi.spyOn(UsuarioRepository.prototype, "eliminar").mockRejectedValue(errorProhibido);
    const { wrapper, authStore } = montar();

    await wrapper.find("#eliminar-cuenta").trigger("click");
    await wrapper.find("#confirmar-eliminar-cuenta").trigger("click");
    await esperar();

    expect(wrapper.text()).toContain("No se pudo eliminar la cuenta.");
    expect(authStore.token).toBe("token-de-prueba");
  });
});
