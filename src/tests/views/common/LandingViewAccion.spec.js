import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// La portada vuelve a enseñar la animación de cómo se pide un acompañamiento
const fuente = readFileSync("src/views/common/LandingView.vue", "utf-8");

describe("LandingView · Míralo en acción", () => {
  test("importa y usa la animación dentro de su propia sección", () => {
    expect(fuente).toContain(
      'import AnimacionComoFunciona from "../../components/animation/AnimacionComoFunciona.vue"',
    );
    expect(fuente).toContain('<section class="landing__accion" aria-labelledby="accion-titulo">');
    expect(fuente).toContain("<AnimacionComoFunciona />");
    expect(fuente).toContain('<h2 id="accion-titulo">Míralo en acción</h2>');
  });

  test("va entre la franja de Xuntinos y Así de sencillo", () => {
    const juntos = fuente.indexOf('class="landing__juntos"');
    const accion = fuente.indexOf('class="landing__accion"');
    const pasos = fuente.indexOf('id="como"');

    expect(juntos).toBeLessThan(accion);
    expect(accion).toBeLessThan(pasos);
  });

  test("la escena tiene un ancho máximo y se centra, también en móvil", () => {
    const bloque = fuente.slice(fuente.indexOf(".landing__accion-escena {"));

    expect(bloque.slice(0, 120)).toContain("max-width: 560px");
    expect(fuente).toMatch(/\.landing__accion \{\s+padding: 48px 20px 0;/);
  });
});

describe("AnimacionComoFunciona · encaja con el prototipo", () => {
  const animacion = readFileSync("src/components/animation/AnimacionComoFunciona.vue", "utf-8");

  test("solo usa azul y ocre: sin verde", () => {
    expect(animacion).not.toContain("--color-secondary");
  });

  test("el escenario es una tarjeta plana con borde fino, sin sombra", () => {
    expect(animacion).toContain("border: 1px solid var(--color-border)");
    expect(animacion).not.toContain("var(--shadow-card)");
  });

  test("los titulares van en Fraunces", () => {
    expect(animacion.match(/font-family: var\(--font-display\)/g)).toHaveLength(2);
  });
});
