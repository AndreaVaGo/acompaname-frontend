import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Las etiquetas (servicios, tareas, grupos, titulaciones...) tienen un solo estilo de la marca:
// azul suave y sin emojis. Las pantallas no les ponen colores propios.
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
function leer(ruta) {
  return readFileSync(ruta, "utf-8");
}

describe("Etiquetas con un solo estilo", () => {
  const etiqueta = leer("src/components/EtiquetaCuidado.vue");

  test("el componente no pinta iconos ni usa la paleta de colores sueltos", () => {
    expect(etiqueta).not.toContain("data-icono");
    expect(etiqueta).not.toContain("coloresDe");
    expect(etiqueta).not.toContain(":style");
  });

  test("las etiquetas normales van en azul suave con letra azul oscura", () => {
    expect(etiqueta).toMatch(/\.etiqueta\s*\{[^}]*background-color:\s*var\(--color-info-bg\)/);
    expect(etiqueta).toMatch(/\.etiqueta\s*\{[^}]*color:\s*var\(--color-accent-dark\)/);
  });

  test("las titulaciones se destacan en azul oscuro con letra blanca", () => {
    expect(etiqueta).toMatch(/\.etiqueta--titulacion\s*\{[^}]*background-color:\s*var\(--color-accent-dark\)/);
    expect(etiqueta).toMatch(/\.etiqueta--titulacion\s*\{[^}]*color:\s*var\(--color-white\)/);
  });

  describe.each([
    "src/components/SolicitudCard.vue",
    "src/views/common/HistorialView.vue",
    "src/views/family/PerfilCuidadorView.vue",
  ])("%s", (ruta) => {
    test("no alterna colores en las etiquetas", () => {
      const fuente = leer(ruta);

      expect(fuente).not.toMatch(/__(necesidad|servicio):nth-child\(3n/);
      expect(fuente).not.toMatch(/\.(solicitudes__necesidad|historial__necesidad|perfil__servicio)\s*\{[^}]*background-color/);
    });
  });
});
