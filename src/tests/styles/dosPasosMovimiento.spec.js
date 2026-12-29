import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Comprueba que las animaciones del segundo paso existen y usan los tokens de movimiento de la web
const codigo = readFileSync("src/components/CodigoDosPasos.vue", "utf-8");
const perfil = readFileSync("src/components/DosPasosPerfil.vue", "utf-8");
const login = readFileSync("src/views/auth/LoginView.vue", "utf-8");
const base = readFileSync("src/styles/base.css", "utf-8");

describe("Animaciones del inicio de sesión en dos pasos", () => {
  test("el código ya no lleva sobre con emoji ni animación de sobre", () => {
    expect(codigo).not.toContain("sobre");
    expect(codigo).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(codigo).toContain('<h2 class="codigo__titulo">Revisa tu correo</h2>');
  });

  test("cada casilla rellenada salta un poco", () => {
    expect(codigo).toContain("@keyframes casilla-pop");
    expect(codigo).toContain(".codigo__casilla--llena");
  });

  test("el escudo late solo cuando el segundo paso está activado", () => {
    expect(perfil).toContain("@keyframes escudo-late");
    expect(perfil).toMatch(/\.dos-pasos__escudo--activo\s*\{[^}]*animation:\s*escudo-late/);
  });

  test("el formulario del perfil se despliega y el login desliza entre pasos", () => {
    expect(perfil).toContain(".dos-pasos-abre-enter-active");
    expect(login).toContain(".paso-enter-active");
    expect(login).toContain('<Transition name="paso" mode="out-in">');
  });

  test("las transiciones usan las duraciones y la curva de la web", () => {
    expect(login).toContain("var(--dur-med) var(--ease-out)");
    expect(perfil).toContain("var(--dur-med) var(--ease-out)");
  });

  test("el campo del código tiene 16px para que el móvil no haga zoom", () => {
    expect(codigo).toMatch(/\.codigo__campo\s*\{[^}]*font-size: 16px/);
  });

  test("quien reduce el movimiento no ve ninguna de estas animaciones (regla global)", () => {
    expect(base).toContain("@media (prefers-reduced-motion: reduce)");
    expect(base).toContain("animation-duration: 0.01ms !important");
  });

  test("los botones del bloque de dos pasos ya tienen su color de relleno sin pasar el ratón", () => {
    expect(perfil).toMatch(/\.dos-pasos__boton\s*\{[^}]*background-color: var\(--color-accent-dark\)[^}]*color: var\(--color-white\)/);
    expect(perfil).toMatch(/\.dos-pasos__boton--desactivar\s*\{[^}]*background-color: var\(--color-accent\)/);
    expect(perfil).not.toContain("--color-secondary");
  });

  test("Mi perfil se divide en tarjetas con título y Cerrar sesión va aparte", () => {
    const miPerfil = readFileSync("src/views/common/MiPerfilView.vue", "utf-8");
    expect(miPerfil).toContain('<h2 class="mi-perfil__seccion">Tus datos</h2>');
    expect(perfil).toContain('<h3 class="dos-pasos__seccion">Seguridad</h3>');
    expect(miPerfil).toContain('class="mi-perfil__acciones"');
  });

  test("el bloque de dos pasos es una tarjeta blanca plana, distinta de las filas grises", () => {
    const bloque = perfil.match(/\.dos-pasos__cabecera\s*\{[^}]*\}/)[0];

    expect(bloque).toContain("background-color: var(--color-white)");
    expect(bloque).toContain("border: 1px solid var(--color-border)");
    expect(bloque).not.toContain("box-shadow");
    expect(bloque).not.toContain("border-left");
  });

  test("en móvil el texto tiene un ancho mínimo y no se queda en una columna estrecha", () => {
    expect(perfil).toMatch(/max-width: 768px\)[\s\S]*\.dos-pasos__textos\s*\{\s*flex:\s*1 1 12rem/);
  });

  test("el escudo es un dibujo, no un emoji", () => {
    expect(perfil).toContain('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" />');
    expect(perfil).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
});
