import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import BuscarView from "../../../views/family/BuscarView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import VerificacionRepository from "../../../repositories/VerificacionRepository";

// ACOM-312: la tarjeta de cada persona cuidadora, como en el prototipo
const MARIA = {
  id: 1,
  usuarioNombre: "María González",
  especialidad: "Acompañamiento con calma",
  ciudad: "Gijón",
  valoracionMedia: 4.9,
  numValoraciones: 12,
  tipoCuidado: "hospitalario",
  tieneVehiculo: true,
  disponibleAhora: true,
  servicios: ["compania"],
  gruposEdad: ["MAYORES"],
  titulaciones: ["ENFERMERIA"],
};

const CARLOS = {
  id: 2,
  usuarioNombre: "Carlos Fernández",
  especialidad: "Paciencia con personas mayores",
  ciudad: "Oviedo",
  valoracionMedia: null,
  numValoraciones: 0,
  tipoCuidado: "domicilio",
  tieneVehiculo: false,
  disponibleAhora: false,
};

async function montar() {
  vi.spyOn(CuidadorRepository.prototype, "getAll").mockResolvedValue([MARIA, CARLOS]);
  vi.spyOn(VerificacionRepository.prototype, "getPublicas").mockResolvedValue([]);
  const router = createRouter({ history: createWebHistory(), routes: [] });
  const wrapper = mount(BuscarView, { global: { plugins: [router] } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return wrapper;
}

describe("BuscarView tarjetas de personas cuidadoras", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("cada persona es un artículo con su nombre en un título de nivel 3", async () => {
    const wrapper = await montar();
    const tarjetas = wrapper.findAll("article.buscar__card");

    expect(tarjetas).toHaveLength(2);
    expect(tarjetas[0].find("h3").text()).toBe("María González");
    expect(tarjetas[1].find("h3").text()).toBe("Carlos Fernández");
  });

  test("bajo el nombre van la ciudad y la valoración con estrella", async () => {
    const wrapper = await montar();
    const linea = wrapper.findAll(".buscar__card-linea");

    expect(linea[0].text()).toContain("Gijón");
    expect(linea[0].text()).toContain("4.9 (12 valoraciones)");
    expect(linea[1].text()).toContain("Oviedo");
    expect(linea[1].text()).toContain("Sin valoraciones todavía");
  });

  test("la frase de la tarjeta es la especialidad", async () => {
    const wrapper = await montar();

    expect(wrapper.findAll(".buscar__card-frase")[0].text()).toBe("Acompañamiento con calma");
  });

  test("las etiquetas son el tipo, el vehículo y la disponibilidad, y solo salen si hay dato", async () => {
    const wrapper = await montar();
    const maria = wrapper.findAll(".buscar__card")[0];
    const carlos = wrapper.findAll(".buscar__card")[1];

    expect(maria.find(".buscar__tag--tipo").text()).toBe("Hospitalario");
    expect(maria.find(".buscar__tag--vehiculo").exists()).toBe(true);
    expect(maria.find(".buscar__tag--disponible").exists()).toBe(true);
    expect(carlos.find(".buscar__tag--tipo").text()).toBe("A domicilio");
    expect(carlos.find(".buscar__tag--vehiculo").exists()).toBe(false);
    expect(carlos.find(".buscar__tag--disponible").exists()).toBe(false);
  });

  test("el botón dice «Ver perfil de» y el primer nombre, y lleva a su perfil", async () => {
    const wrapper = await montar();
    const botones = wrapper.findAll(".buscar__card-boton");

    expect(botones[0].text()).toBe("Ver perfil de María");
    expect(botones[0].attributes("href")).toBe("/cuidador/1");
    expect(botones[1].text()).toBe("Ver perfil de Carlos");
  });

  test("la tarjeta ya no lleva servicios, titulaciones ni grupos de edad", async () => {
    const wrapper = await montar();

    expect(wrapper.find(".buscar__tag--servicio").exists()).toBe(false);
    expect(wrapper.find(".buscar__tag--titulacion").exists()).toBe(false);
    expect(wrapper.find(".buscar__tag--grupo").exists()).toBe(false);
  });
});
