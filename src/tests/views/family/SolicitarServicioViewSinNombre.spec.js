import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { createPinia } from "pinia";
import SolicitarServicioView from "../../../views/family/SolicitarServicioView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import SolicitudRepository from "../../../repositories/SolicitudRepository";
import { useAuthStore } from "../../../stores/auth";

// Sin mock: se prueba lo que ve la gente en la beta, sin preguntar el nombre de la persona

async function montarVista() {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/solicitar/:id", name: "solicitar", component: SolicitarServicioView },
      { path: "/confirmacion", name: "confirmacion", component: { template: "<div>ok</div>" } },
    ],
  });
  await router.push("/solicitar/3");
  await router.isReady();

  const pinia = createPinia();
  const wrapper = mount(SolicitarServicioView, {
    global: { plugins: [router, pinia] },
  });
  useAuthStore(pinia).login(1, "ana@test.com", "12345678", "FAMILIA");

  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

async function rellenar(wrapper) {
  await wrapper.findAll(".solicitar__opcion")[1].trigger("click");
  await wrapper.find("#fecha").setValue("2026-10-10");
  await wrapper.find("#hora-inicio").setValue("09:00");
  await wrapper.find("#hora-fin").setValue("12:00");
  await wrapper.find("#direccion").setValue("Calle Uría 10, Oviedo");
  await wrapper
    .find('input[name="grupo-solicitud"][value="MAYORES"]')
    .setValue(true);
  await wrapper.find("#edad").setValue("81");
}

describe("SolicitarServicioView · sin nombre de la persona", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 1, 10, 0));
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("no hay campo para el nombre, solo la edad", async () => {
    const wrapper = await montarVista();
    await rellenar(wrapper);

    expect(wrapper.find("#paciente").exists()).toBe(false);
    expect(wrapper.find("#edad").exists()).toBe(true);
  });

  test("envía «Persona cuidada» como nombre", async () => {
    const createSpy = vi
      .spyOn(SolicitudRepository.prototype, "create")
      .mockResolvedValue({ id: 9 });
    const wrapper = await montarVista();
    await rellenar(wrapper);

    await wrapper.find("#consentimiento").setValue(true);
    await wrapper.find("form").trigger("submit.prevent");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(createSpy).toHaveBeenCalledTimes(1);
    const enviado = createSpy.mock.calls[0][0];
    expect(enviado.personas).toEqual([
      { nombre: "Persona cuidada", edad: 81, grupoEdad: "MAYORES" },
    ]);
  });

  test("el texto del consentimiento ya no habla del nombre de pila", async () => {
    const wrapper = await montarVista();

    expect(wrapper.text()).not.toContain("nombre de pila");
    expect(wrapper.text()).toContain("edad, dirección o lugar del cuidado");
  });
});
