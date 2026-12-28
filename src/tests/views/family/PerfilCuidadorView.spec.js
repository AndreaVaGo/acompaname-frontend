import { describe, test, expect, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { createPinia } from "pinia";
import PerfilCuidadorView from "../../../views/family/PerfilCuidadorView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";
import ValoracionRepository from "../../../repositories/ValoracionRepository";
import { useAuthStore } from "../../../stores/auth";

// Estos tests comprueban los pagos y los precios, que en la beta están escondidos:
// se activa el interruptor solo aquí. Lo que se ve con el interruptor apagado se
// prueba en PagosEscondidosBeta.spec.js.
vi.mock("@/utils/funcionesBeta", async (importOriginal) => ({
  ...(await importOriginal()),
  PAGOS_ACTIVOS: true,
}));

function crearRouter() {
  return createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/cuidador/:id", name: "perfil-cuidador", component: PerfilCuidadorView },
    ],
  });
}

async function montarVista(rol, ruta = "/cuidador/3") {
  const router = crearRouter();
  await router.push(ruta);
  await router.isReady();

  const pinia = createPinia();
  const wrapper = mount(PerfilCuidadorView, {
    global: {
      plugins: [router, pinia],
    },
  });

  const authStore = useAuthStore(pinia);
  if (rol) {
    authStore.login(1, "ana@test.com", "12345678", rol);
  }

  await new Promise((resolve) => setTimeout(resolve, 0));

  return wrapper;
}

// Cuidador con valoraciones, para los tests de la lista
function cuidadorConValoraciones() {
  return {
    usuarioNombre: "Pepe",
    especialidad: "Geriatría",
    anosExperiencia: 4,
    tarifaHora: 18,
    disponibleAhora: true,
    bio: "Cuidador con experiencia",
    valoracionMedia: 4.5,
    numValoraciones: 2,
  };
}

// Pulsa el enlace de valoraciones y espera a que se pinte la lista
async function abrirLista(wrapper) {
  await wrapper.find(".perfil__valoracion-boton").trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("PerfilCuidadorView", () => {
  // Cada test empieza sin sesión iniciada
  beforeEach(() => {
    sessionStorage.clear();
  });

  test("muestra los datos del cuidador", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.text()).toContain("Pepe");
    expect(wrapper.text()).toContain("Geriatría");
  });

  test("muestra la foto del cuidador si la tiene", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      foto: "https://ejemplo.com/pepe.jpg",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find("img").attributes("src")).toBe(
      "https://ejemplo.com/pepe.jpg"
    );
  });

  test("muestra el monigote si el cuidador no tiene foto", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.find(".foto-cuidador--sin-foto").exists()).toBe(true);
  });

  test("muestra un mensaje de error si falla la carga", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockRejectedValue(
      new Error("fallo")
    );

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.text()).toContain(
      "No se pudo cargar el perfil de la persona cuidadora."
    );
  });

  test("muestra el motivo si el cuidador no existe", async () => {
    const errorNoEncontrado = new Error("fallo");
    errorNoEncontrado.status = 404;
    vi.spyOn(CuidadorRepository.prototype, "getById").mockRejectedValue(
      errorNoEncontrado
    );

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.text()).toContain(
      "No se pudo cargar el perfil de la persona cuidadora. No se ha encontrado lo que buscas."
    );
  });

  test("muestra el botón de solicitar si el usuario es FAMILIA", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__solicitar").exists()).toBe(true);
  });

  test("no muestra el botón de solicitar si el usuario es CUIDADOR", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista("CUIDADOR");

    expect(wrapper.find(".perfil__solicitar").exists()).toBe(false);
  });

  test("un visitante sin sesión ve el enlace para iniciar sesión", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista(null);

    expect(wrapper.text()).toContain("Inicia sesión para solicitar");
    expect(wrapper.text()).not.toContain("Solicitar servicio");
  });

  test("muestra la valoración media y el número de valoraciones", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      valoracionMedia: 4.7,
      numValoraciones: 3,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__valoracion").text()).toContain("4.7");
    expect(wrapper.find(".perfil__valoracion").text()).toContain(
      "3 valoraciones"
    );
  });

  test("con una sola valoración usa el singular", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      valoracionMedia: 5,
      numValoraciones: 1,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__valoracion").text()).toContain(
      "1 valoración)"
    );
  });

  test("avisa si el cuidador todavía no tiene valoraciones", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      valoracionMedia: null,
      numValoraciones: 0,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__valoracion").text()).toContain(
      "Sin valoraciones todavía"
    );
  });

  test("muestra los servicios del cuidador con su nombre", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      servicios: ["compania", "casa"],
    });

    const wrapper = await montarVista("FAMILIA");

    const servicios = wrapper.findAll(".perfil__servicio");
    expect(servicios.length).toBe(2);
    expect(servicios[0].text()).toBe("Compañía y estimulación");
    expect(servicios[1].text()).toBe("Ayuda en casa");
  });

  test("no muestra la sección de servicios si el cuidador no tiene", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      servicios: [],
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__servicios").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Tareas en las que ayuda");
  });

  test("muestra la formación con sus nombres y, al final, las otras titulaciones", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      titulaciones: ["ENFERMERIA", "PRIMEROS_AUXILIOS"],
      otrasTitulaciones: "Curso de geriatría",
    });

    const wrapper = await montarVista("FAMILIA");

    const formacion = wrapper.findAll(".perfil__formacion .perfil__servicio");
    expect(formacion.length).toBe(3);
    expect(formacion[0].text()).toBe("Enfermería");
    expect(formacion[1].text()).toBe("Primeros auxilios");
    expect(formacion[2].text()).toBe("Curso de geriatría");
  });

  test("con solo otras titulaciones también sale la formación", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      titulaciones: [],
      otrasTitulaciones: "Curso de geriatría",
    });

    const wrapper = await montarVista("FAMILIA");

    const formacion = wrapper.findAll(".perfil__formacion .perfil__servicio");
    expect(formacion.length).toBe(1);
    expect(formacion[0].text()).toBe("Curso de geriatría");
  });

  test("no muestra la sección de formación si no hay ninguna", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      titulaciones: [],
      otrasTitulaciones: null,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__formacion").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Formación");
  });

  test("no muestra el sexo del cuidador en el perfil público", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepa",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidadora con experiencia",
      sexo: "MUJER",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.text()).toContain("Pepa");
    expect(wrapper.text()).not.toContain("Sexo");
  });

  test("el enlace a las valoraciones solo aparece si el cuidador tiene", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      valoracionMedia: null,
      numValoraciones: 0,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__valoracion-boton").exists()).toBe(false);
  });

  test("la cabecera tiene el nombre, la ciudad con la valoración y las etiquetas", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      ...cuidadorConValoraciones(),
      ciudad: "Gijón",
    });
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__cabecera h1").text()).toBe("Pepe");
    expect(wrapper.find(".perfil__valoracion").text()).toContain("Gijón");
    expect(wrapper.find(".perfil__valoracion").text()).toContain("4.5 (2 valoraciones)");
    expect(wrapper.find(".perfil__chip--disponible").text()).toBe("Disponible ahora");
    expect(wrapper.find(".perfil__back").text()).toBe("← Volver a la búsqueda");
  });

  test("las tarjetas se llaman Cómo me gusta acompañar y Experiencia y ayuda", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(cuidadorConValoraciones());
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");
    const titulos = wrapper.findAll(".perfil__tarjeta h2").map((h) => h.text());

    expect(titulos).toContain("Cómo me gusta acompañar");
    expect(titulos).toContain("Experiencia y ayuda");
    expect(wrapper.find(".perfil__frase").text()).toBe("Geriatría");
    expect(wrapper.find(".perfil__experiencia").text()).toContain("4 años");
  });

  test("las barras de valoraciones cuentan cuántas hay de cada número de estrellas", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(cuidadorConValoraciones());
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([
      { puntuacion: 5, fecha: "2026-10-12" },
      { puntuacion: 5, fecha: "2026-10-10" },
      { puntuacion: 4, fecha: "2026-10-01" },
    ]);

    const wrapper = await montarVista("FAMILIA");
    const nombres = wrapper.findAll(".perfil__barras-nombre").map((e) => e.text());
    const cantidades = wrapper.findAll(".perfil__barras-n").map((e) => e.text());

    expect(nombres).toEqual(["5 estrellas", "4 estrellas", "3 estrellas", "2 estrellas", "1 estrella"]);
    expect(cantidades).toEqual(["2", "1", "0", "0", "0"]);
    expect(wrapper.find(".perfil__barras-relleno").attributes("style")).toContain("width: 67%");
  });

  test("sin valoraciones no sale la tarjeta de barras", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      ...cuidadorConValoraciones(),
      valoracionMedia: null,
      numValoraciones: 0,
    });
    const espia = vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");

    expect(espia).not.toHaveBeenCalled();
    expect(wrapper.find(".perfil__resumen").exists()).toBe(false);
  });

  test("la caja azul pregunta por el primer nombre y el botón dice Pedir a", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      ...cuidadorConValoraciones(),
      usuarioNombre: "María González",
    });
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find(".perfil__sidebar h2").text()).toBe("¿Os viene bien con María?");
    expect(wrapper.find(".perfil__solicitar").text()).toBe("Pedir a María");
    expect(wrapper.find(".perfil__solicitar").attributes("href")).toBe("/solicitar/3");
  });

  test("las valoraciones se piden al cargar para las barras, pero la lista sigue cerrada hasta pulsar el enlace", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    const espia = vi
      .spyOn(ValoracionRepository.prototype, "getPorCuidador")
      .mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");

    expect(espia).toHaveBeenCalledTimes(1);
    expect(wrapper.find(".perfil__modal").exists()).toBe(false);
  });

  test("si la dirección lleva ?valoraciones=1 abre la lista directamente", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    const espia = vi
      .spyOn(ValoracionRepository.prototype, "getPorCuidador")
      .mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA", "/cuidador/3?valoraciones=1");

    expect(espia).toHaveBeenCalledWith("3");
    expect(wrapper.find(".perfil__modal").exists()).toBe(true);
  });

  test("sin ?valoraciones=1 la lista empieza cerrada", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA", "/cuidador/3");

    expect(wrapper.find(".perfil__modal").exists()).toBe(false);
  });

  test("al pulsar el enlace pide las valoraciones del cuidador y abre la lista", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    const espia = vi
      .spyOn(ValoracionRepository.prototype, "getPorCuidador")
      .mockResolvedValue([]);

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    expect(espia).toHaveBeenCalledWith("3");
    expect(wrapper.find(".perfil__modal").exists()).toBe(true);
    expect(wrapper.find(".perfil__modal").text()).toContain(
      "Valoraciones de Pepe"
    );
  });

  test("la lista muestra estrellas y fecha de cada valoración", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([
      { puntuacion: 5, fecha: "2026-10-12" },
      { puntuacion: 4, fecha: "2026-10-01" },
    ]);

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    const resenas = wrapper.findAll(".perfil__resena");
    expect(resenas.length).toBe(2);
    expect(resenas[0].text()).toContain("12-10-2026");
    expect(resenas[0].find(".perfil__resena-estrellas").text()).toBe(
      "⭐⭐⭐⭐⭐"
    );
    expect(resenas[1].text()).toContain("01-10-2026");
    expect(resenas[1].find(".perfil__resena-estrellas").text()).toBe("⭐⭐⭐⭐");
  });

  test("si la lista llega vacía avisa de que no hay valoraciones", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    expect(wrapper.find(".perfil__modal").text()).toContain(
      "Todavía no hay valoraciones."
    );
    expect(wrapper.find(".perfil__resena").exists()).toBe(false);
  });

  test("si falla la carga de las valoraciones muestra un error", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockRejectedValue(
      new Error("fallo")
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    expect(wrapper.find(".perfil__error").text()).toBe(
      "No se pudieron cargar las valoraciones."
    );
  });

  test("muestra el motivo si el servidor falla al cargar las valoraciones", async () => {
    const errorServidor = new Error("fallo");
    errorServidor.status = 500;
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockRejectedValue(
      errorServidor
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    const texto = wrapper.find(".perfil__error").text();
    expect(texto).toContain("No se pudieron cargar las valoraciones.");
    expect(texto.length).toBeGreaterThan(
      "No se pudieron cargar las valoraciones.".length
    );
  });

  test("la lista se cierra con la cruz", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);
    await wrapper.find(".perfil__cerrar").trigger("click");

    expect(wrapper.find(".perfil__modal").exists()).toBe(false);
  });

  test("la lista se cierra con el botón Cerrar", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);
    await wrapper.find(".perfil__modal .btn--secondary").trigger("click");

    expect(wrapper.find(".perfil__modal").exists()).toBe(false);
  });

  test("la lista se cierra al pulsar fuera de la ventana", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);
    await wrapper.find(".perfil__fondo").trigger("click");

    expect(wrapper.find(".perfil__modal").exists()).toBe(false);
  });

  test("pulsar dentro de la ventana no la cierra", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue(
      []
    );

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);
    await wrapper.find(".perfil__modal").trigger("click");

    expect(wrapper.find(".perfil__modal").exists()).toBe(true);
  });

  test("no muestra comentarios, aunque lleguen del servidor", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue(
      cuidadorConValoraciones()
    );
    vi.spyOn(ValoracionRepository.prototype, "getPorCuidador").mockResolvedValue([
      { puntuacion: 5, comentario: "", fecha: "2026-10-12" },
      { puntuacion: 4, comentario: "Puntual y amable", fecha: "2026-10-01" },
    ]);

    const wrapper = await montarVista("FAMILIA");
    await abrirLista(wrapper);

    const resenas = wrapper.findAll(".perfil__resena");
    expect(resenas.length).toBe(2);
    expect(resenas[0].find(".perfil__resena-estrellas").text()).toBe(
      "⭐⭐⭐⭐⭐"
    );
    expect(resenas[0].find(".perfil__resena-comentario").exists()).toBe(false);
    expect(resenas[1].find(".perfil__resena-comentario").exists()).toBe(false);
    expect(resenas[1].text()).not.toContain("Puntual y amable");
  });

  test("muestra el recargo propio por persona extra", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
      recargoPersonaExtra: 40,
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find('[data-testid="recargo-persona-extra"]').text()).toContain(
      "+40 % por cada persona extra",
    );
  });

  test("sin recargo propio muestra el 25 % por defecto", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getById").mockResolvedValue({
      usuarioNombre: "Pepe",
      especialidad: "Geriatría",
      anosExperiencia: 4,
      tarifaHora: 18,
      disponibleAhora: true,
      bio: "Cuidador con experiencia",
    });

    const wrapper = await montarVista("FAMILIA");

    expect(wrapper.find('[data-testid="recargo-persona-extra"]').text()).toContain(
      "+25 % por cada persona extra",
    );
  });
});