import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import EditarPerfilView from "../../../views/caregiver/EditarPerfilView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";

// ACOM-305: la biografía es texto libre y público, así que el formulario avisa de qué no escribir
const perfil = {
  id: 3,
  especialidad: "Geriatría",
  anosExperiencia: 4,
  tarifaHora: 18,
  recargoPersonaExtra: null,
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

describe("EditarPerfilView · aviso en la biografía", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(CuidadorRepository.prototype, "getMiPerfil").mockResolvedValue(perfil);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("avisa de que la biografía es pública", async () => {
    const wrapper = await montarVista();

    const aviso = wrapper.find('[data-testid="aviso-bio"]');
    expect(aviso.exists()).toBe(true);
    expect(aviso.text()).toContain("público");
  });

  test("pide no escribir teléfono, correo, datos de salud ni datos de otras personas", async () => {
    const wrapper = await montarVista();

    const texto = wrapper.find('[data-testid="aviso-bio"]').text();
    expect(texto).toContain("teléfono");
    expect(texto).toContain("correo");
    expect(texto).toContain("datos de salud");
    expect(texto).toContain("datos de otras personas");
  });

  test("el aviso está unido a la biografía para los lectores de pantalla", async () => {
    const wrapper = await montarVista();

    expect(wrapper.find("#bio").attributes("aria-describedby")).toContain("ayuda-bio");
    expect(wrapper.find("#ayuda-bio").exists()).toBe(true);
  });

  test("el aviso no usa la palabra cuidadores", async () => {
    const wrapper = await montarVista();

    const texto = wrapper.find('[data-testid="aviso-bio"]').text();
    expect(texto).not.toMatch(/\bcuidadores?\b/i);
  });
});
