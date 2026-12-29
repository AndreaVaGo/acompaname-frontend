import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Movimiento del historial y de los perfiles
const base = readFileSync("src/styles/base.css", "utf-8");
const historial = readFileSync("src/views/common/HistorialView.vue", "utf-8");
const miPerfil = readFileSync("src/views/common/MiPerfilView.vue", "utf-8");
const perfilCuidador = readFileSync("src/views/family/PerfilCuidadorView.vue", "utf-8");

describe("pantallas · diseño", () => {
  test("la animación de subir y aparecer está en el CSS global", () => {
    expect(base).toContain("@keyframes entra-sube");
  });

  test("Mi perfil usa tarjetas blancas lisas, sin el fondo ni el cristal globales", () => {
    expect(miPerfil).toContain('class="mi-perfil"');
    expect(miPerfil).toContain('class="mi-perfil__box mi-perfil__cabecera"');
    expect(miPerfil).not.toContain("tarjeta-cristal");
    expect(miPerfil).not.toContain("pantalla");
    expect(perfilCuidador).not.toContain("animation: entra-sube");
  });

  test("el fondo de pantalla no aísla las ventanas emergentes de la barra de arriba", () => {
    const bloque = base.slice(base.indexOf(".pantalla {"), base.indexOf(".pantalla::before"));

    expect(bloque).not.toContain("isolation");
  });

  test("las tarjetas tienen un velo de color propio que se define con --tinte-tarjeta", () => {
    expect(base).toContain("var(--tinte-tarjeta, transparent)");
  });

  test("cada estado del historial tiene su velo de color y su icono", () => {
    expect(historial.match(/--tinte-tarjeta:/g).length).toBe(2);
    expect(historial).toContain('content: "🎉 "');
  });

  test("Mi perfil tiene el avatar azul liso y el título en Fraunces", () => {
    expect(miPerfil).not.toContain("@keyframes avatar-entra");
    expect(miPerfil).not.toContain("linear-gradient");
    expect(miPerfil).toMatch(/\.mi-perfil__avatar\s*\{[^}]*background-color: var\(--color-accent-dark\)/);
    expect(miPerfil).toContain("font-family: var(--font-display)");
  });

  test("el historial usa el fondo y las tarjetas de cristal globales", () => {
    expect(historial).toContain('class="historial pantalla"');
    expect(historial).toContain('class="historial__card tarjeta-cristal"');
  });

  test("las tarjetas del historial entran una tras otra y siguen al ratón", () => {
    expect(historial).toContain(":style=\"{ '--i': Math.min(indice, 8) }\"");
    expect(historial).toContain('@mousemove="moverFoco"');
  });

  test("el color de la línea de arriba de cada tarjeta depende del estado", () => {
    expect(historial).toContain("--borde-tarjeta: var(--color-info)");
  });
});
