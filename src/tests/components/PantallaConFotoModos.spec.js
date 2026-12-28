import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import { readFileSync } from "node:fs";
import PantallaConFoto from "../../components/PantallaConFoto.vue";

// ACOM-312: el panel y las pestañas cambian según se esté en iniciar sesión o en crear cuenta
const archivo = readFileSync("src/components/PantallaConFoto.vue", "utf-8");

function montar(modo) {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: "/login", component: { template: "<div />" } },
      { path: "/registro", component: { template: "<div />" } },
    ],
  });

  return mount(PantallaConFoto, {
    props: { modo },
    slots: { default: "<p id='dentro'>Formulario</p>" },
    global: { plugins: [router] },
  });
}

describe("PantallaConFoto con modo", () => {
  test("en el login el panel da la bienvenida de nuevo", () => {
    const wrapper = montar("login");

    expect(wrapper.find(".pantalla-foto__lema").text()).toBe("Qué alegría verte de nuevo");
    expect(wrapper.find(".pantalla-foto--login").exists()).toBe(true);
  });

  test("en el registro el panel invita a empezar juntos y pasa a la derecha", () => {
    const wrapper = montar("registro");

    expect(wrapper.find(".pantalla-foto__lema").text()).toBe("Empecemos juntos");
    expect(wrapper.find(".pantalla-foto--registro").exists()).toBe(true);
  });

  test("el panel lleva el logo y sigue sin tener campos, enlaces ni botones", () => {
    const wrapper = montar("login");
    const panel = wrapper.find('[data-testid="panel-foto"]');

    expect(panel.find(".pantalla-foto__logo svg").exists()).toBe(true);
    expect(panel.find("input").exists()).toBe(false);
    expect(panel.find("a").exists()).toBe(false);
    expect(panel.find("button").exists()).toBe(false);
  });

  test("el panel enumera tres razones para entrar o para crear la cuenta", () => {
    expect(montar("login").findAll(".pantalla-foto__puntos li")).toHaveLength(3);
    expect(montar("registro").findAll(".pantalla-foto__puntos li")).toHaveLength(3);
  });

  test("las pestañas llevan a iniciar sesión y a crear cuenta", () => {
    const wrapper = montar("login");
    const enlaces = wrapper.findAll(".pantalla-foto__pestanas a");

    expect(enlaces.map((enlace) => enlace.text())).toEqual(["Iniciar sesión", "Crear cuenta"]);
    expect(enlaces.map((enlace) => enlace.attributes("href"))).toEqual(["/login", "/registro"]);
    expect(wrapper.find(".pantalla-foto__pestanas").attributes("aria-label")).toBe("Acceso");
  });

  test("el formulario va después de las pestañas, en la columna del contenido", () => {
    const wrapper = montar("registro");

    expect(wrapper.find(".pantalla-foto__contenido #dentro").exists()).toBe(true);
    expect(wrapper.find(".pantalla-foto__contenido .pantalla-foto__pestanas").exists()).toBe(true);
  });

  test("sin modo no hay pestañas ni logo y el lema es el de siempre", () => {
    const wrapper = montar("");

    expect(wrapper.find(".pantalla-foto__pestanas").exists()).toBe(false);
    expect(wrapper.find(".pantalla-foto__logo").exists()).toBe(false);
    expect(wrapper.find(".pantalla-foto__lema").text()).toBe("Cuidar también es acompañar");
  });

  test("con reducir movimiento el panel no se desliza", () => {
    expect(archivo).toContain(".pantalla-foto--registro .pantalla-foto__panel");
    expect(archivo).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none/);
  });
});
