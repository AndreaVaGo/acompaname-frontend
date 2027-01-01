import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Las cajas de datos y los botones de las solicitudes usan solo el azul y el ocre de la marca
function leer(ruta) {
  return readFileSync(ruta, "utf-8");
}

describe("Solicitudes: cajas y botones con la paleta de la marca", () => {
  const tarjeta = leer("src/components/SolicitudCard.vue");
  const historial = leer("src/views/common/HistorialView.vue");

  test("la caja de datos de la solicitud es gris azulado", () => {
    expect(tarjeta).toMatch(/\.solicitudes__detalles\s*\{[^}]*background-color:\s*var\(--color-soft-bg\)/);
  });

  test("la caja de datos del historial es gris azulado", () => {
    expect(historial).toMatch(/\.historial__detalles\s*\{[^}]*background-color:\s*var\(--color-soft-bg\)/);
  });

  test("el botón de chat es azul oscuro relleno con texto blanco, y el de aceptar es azul oscuro", () => {
    expect(tarjeta).toMatch(/\.solicitudes__chat-fila\s*\{[^]*?background-color:\s*var\(--color-accent-dark\);[^}]*border:\s*1px solid var\(--color-accent-dark\);[^}]*color:\s*var\(--color-white\)/);
    expect(tarjeta).toMatch(/\.solicitudes__btn-aceptar\s*\{[^}]*background-color:\s*var\(--color-accent-dark\)/);
  });

  test("la tarjeta de solicitud ya no usa el verde en cajas ni botones", () => {
    expect(tarjeta).not.toMatch(/\.solicitudes__(detalles|chat-fila|btn-aceptar|chat--nuevo)[^}]*--color-secondary/);
  });

  test("la dirección va en crema ocre en las solicitudes y en el historial", () => {
    expect(tarjeta).toMatch(/\.solicitudes__detalles--lugar\s*\{[^}]*background-color:\s*var\(--color-accent-bg\)/);
    expect(historial).toMatch(/\.historial__lugar\s*\{[^}]*background-color:\s*var\(--color-accent-bg\)/);
  });

  test("'Dejar valoración' no sale subrayado", () => {
    expect(historial).toMatch(/\.historial__footer\s*\{[^]*?\.btn\s*\{[^}]*text-decoration:\s*none/);
  });
});
