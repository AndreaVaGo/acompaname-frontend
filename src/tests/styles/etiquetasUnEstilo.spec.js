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

  test("las etiquetas normales van en gris azulado con letra oscura, como en Buscar", () => {
    expect(etiqueta).toMatch(/\.etiqueta\s*\{[^}]*background-color:\s*var\(--color-soft-bg\)/);
    expect(etiqueta).toMatch(/\.etiqueta\s*\{[^}]*[^-]color:\s*var\(--color-text\)/);
  });

  test("las titulaciones se destacan en azul oscuro con letra blanca", () => {
    expect(etiqueta).toMatch(/\.etiqueta--titulacion\s*\{[^}]*background-color:\s*var\(--color-accent-dark\)/);
    expect(etiqueta).toMatch(/\.etiqueta--titulacion\s*\{[^}]*color:\s*var\(--color-white\)/);
  });

  test("Buscar usa el mismo gris azulado desde la variable, en las etiquetas y en la barra de filtros", () => {
    const buscar = leer("src/views/family/BuscarView.vue");

    expect(buscar).toMatch(/\.buscar__tag\s*\{[^}]*background-color:\s*var\(--color-soft-bg\)/);
    expect(buscar).toMatch(/\.buscar__barra\s*\{[^}]*background-color:\s*var\(--color-soft-bg\)/);
    expect(buscar).not.toContain("#dce8ee");
  });

  test("la búsqueda ya no tiene CSS de iconos en los botones de filtro", () => {
    expect(leer("src/views/family/BuscarView.vue")).not.toContain("data-icono");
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
