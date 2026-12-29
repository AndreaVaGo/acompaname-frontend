import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Diseño de la pantalla Mi calendario: tarjetas blancas lisas, como en el prototipo
const calendario = readFileSync("src/views/caregiver/MiCalendarioView.vue", "utf-8");
const mensual = readFileSync("src/components/CalendarioMensual.vue", "utf-8");

describe("MiCalendarioView · diseño", () => {
  test("ya no usa el fondo animado ni el cristal", () => {
    expect(calendario).toContain('class="calendario"');
    expect(calendario).not.toContain("pantalla");
    expect(calendario).not.toContain("tarjeta-cristal");
  });

  test("el título va en Fraunces y en azul", () => {
    const bloque = calendario.slice(calendario.indexOf(".calendario h1 {"));

    expect(bloque.slice(0, 200)).toContain("font-family: var(--font-display)");
    expect(bloque.slice(0, 200)).toContain("color: var(--color-accent-dark)");
  });

  test("el calendario, el día abierto y los formularios son tarjetas blancas con borde fino", () => {
    const caja = calendario.slice(calendario.indexOf(".calendario__box {"));
    const detalle = calendario.slice(calendario.indexOf(".calendario__detalle {"));

    expect(caja.slice(0, 250)).toContain("background: var(--color-white)");
    expect(caja.slice(0, 250)).toContain("border: 1px solid var(--color-border)");
    expect(detalle.slice(0, 250)).toContain("background: var(--color-white)");
    expect(calendario.match(/calendario__box calendario__box--formulario"/g).length).toBe(3);
  });

  test("no hay emojis ni adornos en los títulos ni en las etiquetas", () => {
    expect(calendario).not.toContain("data-icono");
    expect(calendario).not.toContain("🌿");
    expect(calendario).not.toContain("✔");
    expect(calendario).not.toContain("⏸");
  });

  test("los servicios aceptados van en verde y los ratos ocupados en azul", () => {
    const servicio = calendario.slice(calendario.indexOf(".calendario__servicio {"));

    expect(servicio.slice(0, 300)).toContain("border-left: 4px solid var(--color-secondary)");
    expect(calendario).toContain("Servicio aceptado");
    expect(calendario).toContain("Rato ocupado");
  });

  test("el motivo avisa de que no se escriban datos de salud", () => {
    expect(calendario).toContain("evita datos de salud o personales de otras personas");
  });
});

describe("CalendarioMensual · diseño", () => {
  test("hoy lleva el número en un círculo azul", () => {
    const hoy = mensual.slice(mensual.indexOf(".calendario-mensual__dia--hoy .calendario-mensual__numero"));

    expect(hoy.slice(0, 300)).toContain("border-radius: 50%");
    expect(hoy.slice(0, 300)).toContain("background-color: var(--color-accent-dark)");
  });

  test("los días se levantan al pasar el ratón, solo con ratón", () => {
    expect(mensual).toContain("@media (hover: hover)");
    expect(mensual).toContain("transform: translateY(-2px)");
  });

  test("las flechas y el botón Hoy se rellenan de azul al pasar el ratón", () => {
    const flecha = mensual.slice(mensual.indexOf(".calendario-mensual__flecha:hover"));
    const hoy = mensual.slice(mensual.indexOf(".calendario-mensual__hoy:hover"));

    expect(flecha.slice(0, 120)).toContain("background-color: var(--color-accent-dark)");
    expect(hoy.slice(0, 120)).toContain("background-color: var(--color-accent-dark)");
  });

  test("el día abierto conserva su aro aunque se pase el ratón", () => {
    expect(mensual).toContain(".calendario-mensual__dia--seleccionado:hover");
  });
});
