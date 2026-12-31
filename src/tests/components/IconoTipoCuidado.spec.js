import { describe, test, expect } from "vitest";
import { mount, RouterLinkStub } from "@vue/test-utils";
import SolicitudCard from "../../components/SolicitudCard.vue";
import AdminSolicitudes from "../../components/admin/AdminSolicitudes.vue";

// ACOM-240: el tipo de cuidado se enseña solo con su nombre, sin iconos (diseño sin emojis, ACOM-312)
function tarjeta(tipoCuidado) {
  return mount(SolicitudCard, {
    props: {
      solicitud: {
        id: 1,
        nombrePaciente: "Antonio Serrano",
        tipoCuidado,
        fechaCuidado: "2026-08-12",
        notas: "Notas",
        estado: "PENDIENTE",
      },
      nombreMostrado: "Familia Serrano",
      mostrarAcciones: false,
    },
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

describe("Tipo de cuidado sin icono", () => {
  test("una solicitud de hospital enseña su tipo sin icono", () => {
    const texto = tarjeta("hospitalario").find(".solicitudes__tipo").text();

    expect(texto).toBe("hospitalario");
    expect(texto).not.toContain("🏥");
    expect(texto).not.toContain("🏠");
  });

  test("una solicitud a domicilio enseña su tipo sin icono", () => {
    const texto = tarjeta("domicilio").find(".solicitudes__tipo").text();

    expect(texto).toBe("domicilio");
    expect(texto).not.toContain("🏠");
    expect(texto).not.toContain("🏥");
  });

  test("en el panel de administración la píldora del tipo va sin icono, solo con su nombre", () => {
    const wrapper = mount(AdminSolicitudes, {
      props: {
        solicitudes: [
          {
            id: 1,
            estado: "PENDIENTE",
            tipoCuidado: "hospitalario",
            nombrePaciente: "Rosa",
            nombreFamilia: "Ana",
            nombreCuidador: "Pepe",
            fechaCuidado: "2026-08-12",
          },
          {
            id: 2,
            estado: "PENDIENTE",
            tipoCuidado: "domicilio",
            nombrePaciente: "Juan",
            nombreFamilia: "Luis",
            nombreCuidador: "Marta",
            fechaCuidado: "2026-08-13",
          },
        ],
        estado: "",
      },
    });
    const texto = wrapper.text();

    expect(wrapper.findAll("[data-icono]")).toHaveLength(0);
    expect(texto).toContain("Hospitalario");
    expect(texto).toContain("Domicilio");
    expect(texto).not.toContain("🏥");
    expect(texto).not.toContain("🏠");
  });
});
