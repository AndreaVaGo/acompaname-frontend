import { describe, test, expect, beforeEach, afterEach, vi } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import AdminView from "../../../views/admin/AdminView.vue";
import AdminTarjetas from "../../../components/admin/AdminTarjetas.vue";
import AdminAvisos from "../../../components/admin/AdminAvisos.vue";
import AdminRepository from "../../../repositories/AdminRepository";
import { useAuthStore } from "../../../stores/auth";

// En la beta gratuita no hay pagos ni verificaciones: el panel no los enseña.
// Aquí los interruptores están apagados, como en la web de verdad.
const ESTADISTICAS = {
  totalFamilias: 18,
  totalCuidadores: 9,
  cuidadoresDisponibles: 4,
  solicitudesPendientes: 10,
  solicitudesAceptadas: 7,
  solicitudesRechazadas: 6,
  solicitudesCompletadas: 19,
  solicitudesHospital: 27,
  solicitudesDomicilio: 15,
  ingresosCobrados: 1260,
  ingresosPendientes: 340,
  valoracionMedia: 4.6,
  horasMediasHastaAceptar: 5.0,
};

const AVISOS = {
  pendientesProximas48Horas: 0,
  pendientesVencidas: 0,
  pagosSinCobrarMasDeUnaSemana: 2,
  verificacionesPendientes: 4,
  sugerenciasUltimaSemana: 5,
  usuariosNuevosUltimaSemana: 0,
};

function prepararRepositorio() {
  vi.spyOn(AdminRepository.prototype, "getEstadisticas").mockResolvedValue(ESTADISTICAS);
  vi.spyOn(AdminRepository.prototype, "getAvisos").mockResolvedValue(AVISOS);
  vi.spyOn(AdminRepository.prototype, "getMejoresCuidadores").mockResolvedValue([]);
  vi.spyOn(AdminRepository.prototype, "getUltimasValoraciones").mockResolvedValue([]);
  vi.spyOn(AdminRepository.prototype, "getUsuarios").mockResolvedValue([]);
  vi.spyOn(AdminRepository.prototype, "getSolicitudes").mockResolvedValue([]);
  vi.spyOn(AdminRepository.prototype, "getPagosResumen").mockResolvedValue({});
  vi.spyOn(AdminRepository.prototype, "getPagos").mockResolvedValue([]);
}

describe("Panel de administración · beta gratuita", () => {
  beforeEach(() => {
    sessionStorage.clear();
    setActivePinia(createPinia());
    useAuthStore().login(9, "admin@test.com", "12345678", "ADMIN");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("el menú no tiene Pagos ni Verificaciones", async () => {
    prepararRepositorio();
    const wrapper = mount(AdminView);
    await flushPromises();

    const botones = wrapper.findAll(".admin-menu__boton").map((b) => b.text());

    expect(botones).toEqual(["Resumen", "Solicitudes", "Usuarios", "Sugerencias"]);
  });

  test("no se piden los pagos al abrir el panel", async () => {
    prepararRepositorio();
    mount(AdminView);
    await flushPromises();

    expect(AdminRepository.prototype.getPagosResumen).not.toHaveBeenCalled();
    expect(AdminRepository.prototype.getPagos).not.toHaveBeenCalled();
  });

  test("el resumen no enseña ingresos", async () => {
    prepararRepositorio();
    const wrapper = mount(AdminView);
    await flushPromises();

    expect(wrapper.text()).not.toContain("Ingresos cobrados");
  });

  test("la tarjeta de ingresos no se ve, pero sí las demás", () => {
    const wrapper = mount(AdminTarjetas, { props: { estadisticas: ESTADISTICAS } });

    expect(wrapper.text()).not.toContain("Ingresos cobrados");
    expect(wrapper.text()).toContain("Familias");
    expect(wrapper.text()).toContain("Valoración media");
  });

  test("los avisos no hablan de pagos ni de verificaciones", () => {
    const wrapper = mount(AdminAvisos, { props: { avisos: AVISOS } });
    const texto = wrapper.text();

    expect(texto).not.toContain("verificaciones");
    expect(texto).not.toContain("Revisar verificaciones");
    expect(texto).not.toMatch(/pago/i);
    expect(texto).toContain("Ver sugerencias");
  });
});
