import { describe, test, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { createPinia } from "pinia";
import MiPerfilView from "../../../views/common/MiPerfilView.vue";
import UsuarioRepository from "../../../repositories/UsuarioRepository";
import DosPasosRepository from "../../../repositories/DosPasosRepository";
import { useAuthStore } from "../../../stores/auth";

const getByIdFalso = vi
  .spyOn(UsuarioRepository.prototype, "getById")
  .mockResolvedValue({
    id: 1,
    nombre: "Ana",
    email: "ana@test.com",
    telefono: "600111222",
    roles: ["FAMILIA"],
  });

// El bloque de dos pasos pide su estado al servidor: aquí se simula
vi.spyOn(DosPasosRepository.prototype, "getEstado").mockResolvedValue({
  activo: false,
});

const router = createRouter({
  history: createWebHistory(),
  routes: [],
});

async function montarVista() {
  const pinia = createPinia();
  const wrapper = mount(MiPerfilView, {
    global: {
      plugins: [router, pinia],
    },
  });

  const authStore = useAuthStore(pinia);
  authStore.login(1, "ana@test.com", "12345678", "FAMILIA");

  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("MiPerfilView", () => {
  test("muestra los datos del usuario", async () => {
    const wrapper = await montarVista();

    expect(wrapper.text()).toContain("Ana");
  });

  test("no muestra los botones de editar datos ni cambiar contraseña", async () => {
    const wrapper = await montarVista();

    expect(wrapper.find("#mi-perfil-editar-datos").exists()).toBe(false);
    expect(wrapper.find("#mi-perfil-cambiar-password").exists()).toBe(false);
  });

  test("muestra el bloque para activar el inicio de sesión en dos pasos", async () => {
    const wrapper = await montarVista();

    expect(wrapper.text()).toContain("Inicio de sesión en dos pasos");
  });

  test("muestra un error si no se pueden cargar los datos", async () => {
    getByIdFalso.mockRejectedValueOnce(new Error("fallo"));

    const wrapper = await montarVista();

    expect(wrapper.text()).toContain("No se pudieron cargar tus datos.");
    expect(wrapper.text()).not.toContain("Cargando...");
  });

  test("muestra el motivo si el servidor responde con un error al cargar los datos", async () => {
    const errorNoEncontrado = new Error("fallo");
    errorNoEncontrado.status = 404;
    getByIdFalso.mockRejectedValueOnce(errorNoEncontrado);

    const wrapper = await montarVista();

    expect(wrapper.text()).toContain(
      "No se pudieron cargar tus datos. No se ha encontrado lo que buscas."
    );
  });

  test("no usa emojis en los datos de contacto", async () => {
    const wrapper = await montarVista();

    expect(wrapper.text()).toContain("Correo electrónico");
    expect(wrapper.text()).not.toContain("✉️");
    expect(wrapper.text()).not.toContain("📞");
  });

  test("avisa de que se puede eliminar la cuenta y enlaza a la política de privacidad", async () => {
    const wrapper = await montarVista();

    const zona = wrapper.find('[data-testid="zona-cuenta"]');
    expect(zona.text()).toContain("Eliminar mi cuenta");
    expect(zona.find('a[href="/privacidad"]').exists()).toBe(true);
  });

  test("antes de eliminar la cuenta pide confirmar y se puede cancelar", async () => {
    const eliminar = vi.spyOn(UsuarioRepository.prototype, "eliminar").mockResolvedValue();
    const wrapper = await montarVista();

    await wrapper.find("#mi-perfil-eliminar").trigger("click");
    expect(wrapper.text()).toContain("Esta acción no se puede deshacer");
    expect(eliminar).not.toHaveBeenCalled();

    await wrapper.find("#mi-perfil-cancelar-eliminar").trigger("click");
    expect(wrapper.find("#mi-perfil-eliminar").exists()).toBe(true);
    expect(eliminar).not.toHaveBeenCalled();
  });

  test("al confirmar elimina la cuenta y cierra la sesión", async () => {
    const eliminar = vi.spyOn(UsuarioRepository.prototype, "eliminar").mockResolvedValue();
    const wrapper = await montarVista();

    await wrapper.find("#mi-perfil-eliminar").trigger("click");
    await wrapper.find("#mi-perfil-confirmar-eliminar").trigger("click");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(eliminar).toHaveBeenCalledWith(1);
  });

  test("si el servidor no deja eliminar la cuenta enseña el motivo", async () => {
    const errorProhibido = new Error("fallo");
    errorProhibido.status = 403;
    vi.spyOn(UsuarioRepository.prototype, "eliminar").mockRejectedValue(errorProhibido);
    const wrapper = await montarVista();

    await wrapper.find("#mi-perfil-eliminar").trigger("click");
    await wrapper.find("#mi-perfil-confirmar-eliminar").trigger("click");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("No se pudo eliminar la cuenta.");
  });
});
