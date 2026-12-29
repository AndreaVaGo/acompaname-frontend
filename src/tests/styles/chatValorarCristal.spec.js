import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Diseño de cristal en el chat y en la pantalla de valorar
const chat = readFileSync("src/views/common/ChatView.vue", "utf-8");
const valorar = readFileSync("src/views/family/ValorarView.vue", "utf-8");

describe("ChatView · diseño", () => {
  test("usa una caja blanca lisa, sin el fondo ni el cristal globales", () => {
    expect(chat).toContain('class="chat"');
    expect(chat).toContain('class="chat__caja"');
    expect(chat).not.toContain("tarjeta-cristal");
  });

  test("la caja del chat es blanca con borde y no tiene efectos al pasar el ratón", () => {
    expect(chat).toMatch(/\.chat__caja\s*\{[^}]*background: var\(--color-white\)[^}]*border: 1px solid var\(--color-border\)/);
    expect(chat).not.toContain(".chat__caja:hover");
  });

  test("mis mensajes llevan un color liso, sin degradado", () => {
    const bloque = chat.slice(chat.indexOf(".chat__mensaje--mio {"));

    expect(bloque.slice(0, 250)).toContain("background-color: var(--color-accent-bg)");
    expect(bloque.slice(0, 250)).not.toContain("linear-gradient");
  });

  test("el contenedor no pone fondo propio, para que se vea el fondo animado", () => {
    const bloque = chat.slice(chat.indexOf(".chat {"), chat.indexOf(".chat__volver"));

    expect(bloque).not.toContain("background-color");
  });
});

describe("ValorarView · diseño", () => {
  test("usa una tarjeta blanca lisa, sin el fondo ni el cristal globales", () => {
    expect(valorar).toContain('class="valorar"');
    expect(valorar).toContain('class="valorar__box"');
    expect(valorar).not.toContain("tarjeta-cristal");
  });

  test("el contenedor no pone fondo propio", () => {
    const bloque = valorar.slice(valorar.indexOf(".valorar {"), valorar.indexOf(".valorar__wrapper"));

    expect(bloque).not.toContain("background-color");
  });

  test("las estrellas crecen y giran un poco al pasar el ratón", () => {
    expect(valorar).toContain("transform: scale(1.25) rotate(-8deg)");
    expect(valorar).toContain("transform var(--dur-fast) var(--ease-out)");
  });
});
