import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import EditarPerfilView from "../../../views/caregiver/EditarPerfilView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";

// ACOM-290: en la beta gratuita (PAGOS_ACTIVOS apagado) el perfil no pide tarifa ni recargo.
// Aquí no se mockea funcionesBeta: se prueba con los valores reales de la beta.
const perfil = {
  id: 3,
  especialidad: "Geriatría",
  anosExperiencia: 4,
  tarifaHora: 18,
  recargoPersonaExtra: 30,
  bio: "Cuido personas mayores desde hace años",
  tieneVehiculo: true,
  disponibleAhora: false,
  usuarioId: 8,
  usuarioNombre: "Pepe",
};

async function montarVista() {
  const wrapper = mount(EditarPerfilView);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("EditarPerfilView · beta sin pagos", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(CuidadorRepository.prototype, "getMiPerfil").mockResolvedValue(perfil);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("no enseña la tarifa, el desplazamiento ni el recargo", async () => {
    const wrapper = await montarVista();

    expect(wrapper.find("#tarifa").exists()).toBe(false);
    expect(wrapper.find("#recargo").exists()).toBe(false);
    expect(wrapper.find('[data-testid="ayuda-desplazamiento"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Tarifa por hora");
    expect(wrapper.text()).not.toContain("Recargo por persona extra");
  });

  test("sigue pidiendo los años de experiencia", async () => {
    const wrapper = await montarVista();

    expect(wrapper.find("#anos").exists()).toBe(true);
    expect(wrapper.text()).toContain("Experiencia");
    expect(wrapper.text()).not.toContain("Experiencia y tarifa");
  });

  test("guarda el perfil sin pedir tarifa y conserva la que ya tenía", async () => {
    const updateSpy = vi
      .spyOn(CuidadorRepository.prototype, "update")
      .mockResolvedValue({});

    const wrapper = await montarVista();
    await wrapper.find("form").trigger("submit.prevent");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy.mock.calls[0][1].tarifaHora).toBe(18);
    expect(updateSpy.mock.calls[0][1].recargoPersonaExtra).toBe(30);
    expect(wrapper.text()).toContain("Perfil guardado correctamente.");
  });

  test("un perfil sin tarifa (0) se puede guardar", async () => {
    CuidadorRepository.prototype.getMiPerfil.mockResolvedValue({
      ...perfil,
      tarifaHora: 0,
      recargoPersonaExtra: null,
    });
    const updateSpy = vi
      .spyOn(CuidadorRepository.prototype, "update")
      .mockResolvedValue({});

    const wrapper = await montarVista();
    await wrapper.find("form").trigger("submit.prevent");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).not.toContain("La tarifa por hora debe ser mayor que 0.");
  });

  test("en la beta no se pide el sexo ni la verificación del perfil", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getMiPerfil").mockResolvedValue(perfil);

    const wrapper = await montarVista();

    expect(wrapper.find("#sexo").exists()).toBe(false);
    expect(wrapper.find('[data-testid="verificacion-perfil"]').exists()).toBe(false);
  });

  test("avisa de que el perfil es público y enlaza la política de privacidad", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getMiPerfil").mockResolvedValue(perfil);

    const wrapper = await montarVista();
    const aviso = wrapper.find('[data-testid="aviso-publico"]');

    expect(aviso.text()).toContain("Tu perfil es público");
    expect(aviso.find("a").attributes("href")).toBe("/privacidad");
  });
});
