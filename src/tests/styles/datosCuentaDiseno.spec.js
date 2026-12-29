import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// ACOM-312: Editar datos y Cambiar contraseña siguen el prototipo: tarjetas blancas lisas, sin emojis
const pantallas = [
  { nombre: "EditarDatosView", ruta: "src/views/common/EditarDatosView.vue", clase: "editar-datos" },
  { nombre: "CambiarPasswordView", ruta: "src/views/common/CambiarPasswordView.vue", clase: "cambiar-password" },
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
