import { describe, test, expect, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import BuscarView from "../../../views/family/BuscarView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import SolicitudRepository from "../../../repositories/SolicitudRepository";

// Estos tests comprueban los grupos de menores y los antecedentes, que en la beta están
// desactivados: se activa el interruptor solo aquí. Lo que pasa con el interruptor
// apagado se prueba en funcionesBeta.spec.js y SelectorGruposBeta.spec.js.
vi.mock("@/utils/funcionesBeta", async (importOriginal) => ({
  ...(await importOriginal()),
  MENORES_ACTIVOS: true,
}));

vi.spyOn(CuidadorRepository.prototype, "getAll").mockResolvedValue([
  {
    id: 1,
    usuarioNombre: "Pepe",
    especialidad: "Geriatría",
    tarifaHora: 15,
    tieneVehiculo: true,
    disponibleAhora: true,
    ciudad: "Oviedo",
    valoracionMedia: 4.7,
    numValoraciones: 3,
    tipoCuidado: "hospitalario",
    servicios: ["compania", "movimiento"],
    sexo: "HOMBRE",
    gruposEdad: ["ADULTOS", "MAYORES"],
    titulaciones: ["PRIMEROS_AUXILIOS"],
  },
  {
    id: 2,
    usuarioNombre: "Ana",
    especialidad: "Enfermería",
    tarifaHora: 20,
    tieneVehiculo: false,
    disponibleAhora: false,
    foto: "https://ejemplo.com/ana.jpg",
    ciudad: "Gijón",
    valoracionMedia: null,
    numValoraciones: 0,
    tipoCuidado: "domicilio",
    servicios: ["compania"],
    sexo: "MUJER",
    gruposEdad: ["BEBES", "NINOS"],
    titulaciones: ["ENFERMERIA", "AUXILIAR_ENFERMERIA"],
  },
  {
    id: 3,
    usuarioNombre: "Luis",
    especialidad: "Fisioterapia",
    tarifaHora: 18,
    tieneVehiculo: false,
    disponibleAhora: false,
    ciudad: "Avilés",
    valoracionMedia: 3.5,
    numValoraciones: 2,
  },
]);

// Ana (id 2) es la cuidadora que tiene un servicio aceptado en esas fechas
const ocupadosFalso = vi
  .spyOn(SolicitudRepository.prototype, "getCuidadoresOcupados")
  .mockResolvedValue([2]);

beforeEach(() => {
  ocupadosFalso.mockClear();
});

const router = createRouter({
  history: createWebHistory(),
  routes: [],
});

describe("BuscarView", () => {
  test("muestra los cuidadores cargados", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("Pepe");
  });

  test("muestra la foto si el cuidador la tiene", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    const fotos = wrapper.findAll("img");
    expect(fotos.length).toBe(1);
    expect(fotos[0].attributes("src")).toBe("https://ejemplo.com/ana.jpg");
  });

  test("muestra la ciudad del cuidador en la tarjeta", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("Oviedo");
    expect(wrapper.text()).toContain("Gijón");
  });

  test("filtra los cuidadores por ciudad", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-ciudad").setValue("oviedo");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).not.toContain("Ana");
  });

  test("el filtro Disponible ahora solo deja los cuidadores disponibles", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-disponible").trigger("click");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).not.toContain("Ana");
  });

  test("pulsar otra vez Solo disponibles hoy vuelve a mostrar a todos", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-disponible").trigger("click");
    await wrapper.find("#filtro-disponible").trigger("click");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).toContain("Ana");
  });

  test("muestra la valoración media y cuántas valoraciones tiene", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("4.7 (3 valoraciones)");
    expect(wrapper.text()).toContain("3.5 (2 valoraciones)");
  });

  test("la valoración lleva al perfil con la lista de valoraciones abierta", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    const enlaces = wrapper.findAll(".buscar__card-valoracion-enlace");
    expect(enlaces[0].attributes("href")).toBe("/cuidador/1?valoraciones=1");
    expect(enlaces[0].text()).toContain("4.7");
  });

  test("sin valoraciones no hay enlace a la lista", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    // Pepe y Luis tienen valoraciones; Ana no
    expect(wrapper.findAll(".buscar__card-valoracion-enlace").length).toBe(2);
  });

  test("avisa si el cuidador todavía no tiene valoraciones", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("Sin valoraciones todavía");
  });

  test("muestra el tipo de cuidado en la tarjeta (sin dato cuenta como ambos)", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    const etiquetas = wrapper.findAll(".buscar__tag--tipo");
    expect(etiquetas.length).toBe(3);
    expect(etiquetas[0].text()).toBe("Hospitalario");
    expect(etiquetas[1].text()).toBe("A domicilio");
    expect(etiquetas[2].text()).toBe("Hospital y domicilio");
  });

  test("el filtro Hospitalario deja a los hospitalarios y a los que hacen ambos", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-tipo-hospitalario").trigger("click");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).toContain("Luis");
    expect(wrapper.text()).not.toContain("Ana");
  });

  test("el filtro A domicilio deja a los de domicilio y a los que hacen ambos", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-tipo-domicilio").trigger("click");

    expect(wrapper.text()).toContain("Ana");
    expect(wrapper.text()).toContain("Luis");
    expect(wrapper.text()).not.toContain("Pepe");
  });

  test("pulsar otra vez el mismo panel vuelve a mostrar todos los tipos", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    await wrapper.find("#filtro-tipo-domicilio").trigger("click");
    await wrapper.find("#filtro-tipo-domicilio").trigger("click");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).toContain("Ana");
    expect(wrapper.text()).toContain("Luis");
    expect(wrapper.find("#filtro-tipo-domicilio").attributes("aria-pressed")).toBe("false");
  });

  test("la tarjeta no repite los servicios, las titulaciones ni los grupos de edad", async () => {
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.find(".buscar__tag--servicio").exists()).toBe(false);
    expect(wrapper.find(".buscar__tag--titulacion").exists()).toBe(false);
    expect(wrapper.find(".buscar__tag--grupo").exists()).toBe(false);
  });

  test("si falla la carga de cuidadores avisa en la pantalla", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getAll").mockRejectedValueOnce(
      new Error("fallo"),
    );
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain("No se pudieron cargar las personas cuidadoras.");
  });

  test("muestra el motivo si el servidor responde con un error al cargar los cuidadores", async () => {
    const errorNoEncontrado = new Error("fallo");
    errorNoEncontrado.status = 404;
    vi.spyOn(CuidadorRepository.prototype, "getAll").mockRejectedValueOnce(
      errorNoEncontrado,
    );
    const wrapper = mount(BuscarView, {
      global: { plugins: [router] },
    });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain(
      "No se pudieron cargar las personas cuidadoras. No se ha encontrado lo que buscas.",
    );
  });

});