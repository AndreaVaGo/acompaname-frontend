import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// ACOM-312: Editar datos, Cambiar contraseña, Sugerencias, Valorar y Confirmación siguen el prototipo: tarjetas blancas lisas, sin emojis
const pantallas = [
  { nombre: "EditarDatosView", ruta: "src/views/common/EditarDatosView.vue", clase: "editar-datos" },
  { nombre: "CambiarPasswordView", ruta: "src/views/common/CambiarPasswordView.vue", clase: "cambiar-password" },
  { nombre: "EnviarSugerenciaView", ruta: "src/views/common/EnviarSugerenciaView.vue", clase: "sugerencia" },
  { nombre: "ValorarView", ruta: "src/views/family/ValorarView.vue", clase: "valorar" },
  { nombre: "ConfirmacionView", ruta: "src/views/family/ConfirmacionView.vue", clase: "confirmacion" },
];

describe.each(pantallas)("$nombre · diseño liso", ({ ruta, clase }) => {
  const fuente = readFileSync(ruta, "utf-8");

  test("no usa el fondo ni el cristal globales", () => {
    expect(fuente).toContain(`class="${clase}"`);
    expect(fuente).not.toContain("tarjeta-cristal");
    expect(fuente).not.toContain("pantalla");
  });

  test("la tarjeta es blanca con borde", () => {
    expect(fuente).toMatch(new RegExp(`\\.${clase}__box\\s*\\{[^}]*background: var\\(--color-white\\)[^}]*border: 1px solid var\\(--color-border\\)`));
  });

  test("el título es de Fraunces y no hay emojis en los títulos de sección", () => {
    expect(fuente).toMatch(new RegExp(`\\.${clase} h1\\s*\\{[^}]*font-family: var\\(--font-display\\)`));
    expect(fuente).not.toContain("data-icono");
    expect(fuente).not.toContain("radial-gradient");
  });
});

describe("ConfirmacionView · diseño liso", () => {
  const fuente = readFileSync("src/views/family/ConfirmacionView.vue", "utf-8");

  test("la tarjeta no recorta el aro del tic", () => {
    const bloque = fuente.slice(fuente.indexOf(".confirmacion__box {"));

    expect(bloque.slice(0, 400)).toContain("overflow: visible");
  });
});

describe("formularios · estilo común del prototipo", () => {
  const base = readFileSync("src/styles/base.css", "utf-8");

  test("los campos son altos y con el borde marcado", () => {
    expect(base).toContain("min-height: 52px");
    expect(base).toContain("border: 2px solid var(--color-border)");
    expect(base).toContain("border-radius: 12px");
  });

  test("los títulos de sección van en Fraunces y no pintan emojis", () => {
    const bloque = base.slice(base.indexOf(".titulo-seccion {"), base.indexOf(".formulario {"));

    expect(bloque).toContain("font-family: var(--font-display)");
    expect(bloque).not.toContain("attr(data-icono)");
  });
});
