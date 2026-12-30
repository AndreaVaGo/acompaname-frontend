import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Pantallas de la beta sin emojis: los iconos son dibujos o texto
const emojis = /[\u{1F300}-\u{1FAFF}\u{2B50}]/u;
const archivos = [
  "src/components/admin/AdminSugerencias.vue",
  "src/components/SolicitudCard.vue",
  "src/views/common/HistorialView.vue",
  "src/views/family/ConfirmacionView.vue",
  "src/views/caregiver/EditarPerfilView.vue",
  "src/views/family/BuscarView.vue",
  "src/views/family/PerfilCuidadorView.vue",
  "src/views/family/ValorarView.vue",
];

describe.each(archivos)("%s", (ruta) => {
  test("no tiene emojis", () => {
    expect(readFileSync(ruta, "utf-8")).not.toMatch(emojis);
  });
});

describe("Estrellas", () => {
  test("las valoraciones y el formulario de valorar usan el signo ★ con color de la marca", () => {
    const valorar = readFileSync("src/views/family/ValorarView.vue", "utf-8");
    const perfil = readFileSync("src/views/family/PerfilCuidadorView.vue", "utf-8");

    expect(valorar).toMatch(/\.valorar__estrella--active\s*\{\s*color: var\(--color-accent-dark\)/);
    expect(valorar).not.toContain("grayscale");
    expect(perfil).toContain('"★".repeat(puntuacion)');
  });
});
