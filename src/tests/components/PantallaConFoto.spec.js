import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { readFileSync } from "node:fs";
import PantallaConFoto from "../../components/PantallaConFoto.vue";

// Pantalla de acceso (login y registro) con panel de color, como en el prototipo
const archivo = readFileSync("src/components/PantallaConFoto.vue", "utf-8");
function montar(contenido = "<p id='dentro'>Formulario</p>") {
  return mount(PantallaConFoto, { slots: { default: contenido } });
}

describe("PantallaConFoto", () => {
  test("enseña el contenido que se le pasa", () => {
    const wrapper = montar();

    expect(wrapper.find("#dentro").exists()).toBe(true);
    expect(wrapper.find(".pantalla-foto__contenido").text()).toContain("Formulario");
  });

  test("el contenido va dentro de su propia columna, no del panel", () => {
    const wrapper = montar();

    expect(wrapper.find('[data-testid="panel-foto"] #dentro').exists()).toBe(false);
  });

  test("el panel es decorativo y ya no lleva foto", () => {
    const wrapper = montar();

    expect(wrapper.find('[data-testid="panel-foto"]').attributes("aria-hidden")).toBe("true");
    expect(wrapper.find("img").exists()).toBe(false);
  });

  test("sin modo lleva el lema de siempre", () => {
    const wrapper = montar();

    expect(wrapper.find(".pantalla-foto__lema").text()).toBe("Cuidar también es acompañar");
  });

  test("sin contenido sigue enseñando el panel sin romperse", () => {
    const wrapper = mount(PantallaConFoto);

    expect(wrapper.find('[data-testid="panel-foto"]').exists()).toBe(true);
    expect(wrapper.find(".pantalla-foto__contenido").text()).toBe("");
  });

  test("solo se anima transform y opacity", () => {
    const keyframes = archivo.match(/@keyframes[^{]+\{[\s\S]*?\n\}/g).join("\n");
    const propiedades = keyframes.match(/^\s+([a-z-]+):/gm).map((p) => p.trim().replace(":", ""));

    for (const propiedad of propiedades) {
      expect(["transform", "opacity"]).toContain(propiedad);
    }
  });

  test("con reducir movimiento el panel no se desliza", () => {
    const bloque = archivo.slice(archivo.indexOf("@media (prefers-reduced-motion: reduce)"));

    expect(bloque).toContain("animation: none");
  });
});
