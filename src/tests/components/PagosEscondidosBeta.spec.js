import { describe, test, expect, beforeEach, afterEach, vi } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import UsuarioRepository from "../../repositories/UsuarioRepository";
import SolicitudRepository from "../../repositories/SolicitudRepository";
import PagoRepository from "../../repositories/PagoRepository";
import NavBar from "../../components/NavBar.vue";
import SolicitudCard from "../../components/SolicitudCard.vue";
import pinia from "../../pinia/pinia";
import appRouter from "../../router/index";

// Sin mock: se prueba lo que ve la gente en la beta, con los pagos escondidos

describe("beta sin pagos", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("menú", () => {
    const router = createRouter({ history: createWebHistory(), routes: [] });

    beforeEach(async () => {
      sessionStorage.clear();
      setActivePinia(createPinia());
      await router.push("/");
      vi.spyOn(UsuarioRepository.prototype, "getById").mockResolvedValue({
        nombre: "Ana",
      });
    });

    test("la familia no ve el enlace Pagos", async () => {
      vi.spyOn(SolicitudRepository.prototype, "getMisSolicitudes").mockResolvedValue([]);
      vi.spyOn(PagoRepository.prototype, "getMisPagos").mockResolvedValue([]);
      useAuthStore().login(1, "ana@test.com", "12345678", "FAMILIA");

      const wrapper = mount(NavBar, { global: { plugins: [router] } });
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(wrapper.find('a[href="/pagos"]').exists()).toBe(false);
    });

    test("no avisa de pagos pendientes ni los consulta", async () => {
      vi.spyOn(SolicitudRepository.prototype, "getMisSolicitudes").mockResolvedValue([
        { id: 1, estado: "COMPLETADA" },
      ]);
      const pagos = vi
        .spyOn(PagoRepository.prototype, "getMisPagos")
        .mockResolvedValue([]);
      useAuthStore().login(1, "ana@test.com", "12345678", "FAMILIA");

      const wrapper = mount(NavBar, { global: { plugins: [router] } });
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(wrapper.find(".navbar__aviso").exists()).toBe(false);
      expect(pagos).not.toHaveBeenCalled();
    });
  });

  describe("tarjeta de solicitud", () => {
    function montarTarjeta() {
      return mount(SolicitudCard, {
        props: {
          solicitud: {
            id: 1,
            nombrePaciente: "Persona cuidada",
            tipoCuidado: "hospitalario",
            fechaCuidado: "2026-08-12",
            estado: "COMPLETADA",
          },
          nombreMostrado: "cuidador demo",
          mostrarAcciones: false,
          valorada: false,
          pagado: false,
        },
        global: { stubs: { RouterLink: RouterLinkStub } },
      });
    }

    test("no enseña el botón Pagar ni Pagado", () => {
      const wrapper = montarTarjeta();

      expect(wrapper.text()).not.toContain("Pagar");
      expect(wrapper.text()).not.toContain("Pagado");
    });

    test("sigue enseñando el enlace para dejar la valoración", () => {
      const wrapper = montarTarjeta();

      expect(wrapper.text()).toContain("Dejar valoración");
    });
  });

  describe("direcciones de pago", () => {
    afterEach(() => {
      useAuthStore(pinia).logout();
    });

    test("una familia que entra en /pagos vuelve al inicio", async () => {
      await appRouter.push("/buscar");
      useAuthStore(pinia).login(1, "ana@test.com", "12345678", "FAMILIA");

      await appRouter.push("/pagos");

      expect(appRouter.currentRoute.value.path).toBe("/");
    });

    test("una familia que entra en /pagar/5 vuelve al inicio", async () => {
      await appRouter.push("/buscar");
      useAuthStore(pinia).login(1, "ana@test.com", "12345678", "FAMILIA");

      await appRouter.push("/pagar/5");

      expect(appRouter.currentRoute.value.path).toBe("/");
    });
  });
});
