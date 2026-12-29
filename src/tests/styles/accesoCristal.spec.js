import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Pantallas para recuperar la contraseña: formulario limpio, sin tarjeta de cristal, como iniciar sesión
const pantallas = [
  { nombre: "OlvidePasswordView", ruta: "src/views/auth/OlvidePasswordView.vue", clase: "olvide" },
  { nombre: "RestablecerPasswordView", ruta: "src/views/auth/RestablecerPasswordView.vue", clase: "restablecer" },
];

describe.each(pantallas)("$nombre · diseño", ({ ruta, clase }) => {
  const fuente = readFileSync(ruta, "utf-8");

  test("ya no usa el cristal ni el fondo animado", () => {
    expect(fuente).toContain(`class="${clase}"`);
    expect(fuente).not.toContain("tarjeta-cristal");
    expect(fuente).not.toContain("pantalla");
    expect(fuente).not.toContain("--borde-tarjeta");
  });

  test("el título va en Fraunces y azul", () => {
    const bloque = fuente.slice(fuente.indexOf(`.${clase} h1 {`));

    expect(bloque.slice(0, 220)).toContain("font-family: var(--font-display)");
    expect(bloque.slice(0, 220)).toContain("color: var(--color-accent-dark)");
  });

  test("no hay emojis ni degradados", () => {
    expect(fuente).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(fuente).not.toContain("gradient");
    expect(fuente).not.toContain("data-icono");
  });

  test("el botón es alto, como el de iniciar sesión", () => {
    expect(fuente).toContain("min-height: 54px");
  });
});
