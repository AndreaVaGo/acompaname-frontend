import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Diseño del panel de administración: tarjetas blancas lisas con borde fino, como en el prototipo
const vista = readFileSync("src/views/admin/AdminView.vue", "utf-8");
const menu = readFileSync("src/components/admin/AdminMenu.vue", "utf-8");
const tarjetas = readFileSync("src/components/admin/AdminTarjetas.vue", "utf-8");
const pagos = readFileSync("src/components/admin/AdminPagosTarjetas.vue", "utf-8");
const sugerencias = readFileSync("src/components/admin/AdminSugerencias.vue", "utf-8");

describe("Panel de administración · diseño", () => {
  test("la vista ya no usa el fondo animado y el título va en Fraunces y azul", () => {
    const titulo = vista.slice(vista.indexOf(".admin h1 {"));

    expect(vista).toContain('class="admin"');
    expect(vista).not.toContain("admin pantalla");
    expect(titulo.slice(0, 200)).toContain("font-family: var(--font-display)");
    expect(titulo.slice(0, 200)).toContain("color: var(--color-accent-dark)");
  });

  test("las tarjetas de resumen son blancas, con borde fino y una barra de color a la izquierda", () => {
    for (const codigo of [tarjetas, pagos]) {
      expect(codigo).not.toContain("tarjeta-cristal");
      expect(codigo).not.toContain("--tinte-tarjeta");
      expect(codigo).toContain("background-color: var(--color-white)");
      expect(codigo).toContain("border: 1px solid var(--color-border)");
      expect(codigo.match(/border-left-color:/g).length).toBe(3);
    }
  });

  test("el menú lateral es una tarjeta blanca lisa, sin cristal", () => {
    expect(menu).not.toContain("backdrop-filter");
    expect(menu).toContain("background-color: var(--color-white)");
    expect(menu).toContain("border: 1px solid var(--color-border)");
  });

  test("las tarjetas de sugerencias son blancas y no se levantan", () => {
    expect(sugerencias).not.toContain("rgba(255, 255, 255");
    expect(sugerencias).not.toContain("translateY(-2px)");
  });

  // Si la columna fuera 1fr, las pestañas del móvil estirarían la página y se cortaría por la derecha
  test("la columna del contenido no crece más que la pantalla (minmax(0, 1fr))", () => {
    expect(vista).toContain("grid-template-columns: 200px minmax(0, 1fr)");
    expect(vista).toContain("grid-template-columns: minmax(0, 1fr)");
    expect(vista).not.toMatch(/grid-template-columns: 1fr;/);
  });

  test("las pestañas del móvil pasan a otra línea y no necesitan deslizarse", () => {
    const movil = menu.slice(menu.indexOf("@media (max-width: 768px)"));

    expect(movil).toContain("flex-wrap: wrap");
    expect(movil).not.toContain("overflow-x");
    expect(movil).not.toContain("scrollbar");
  });
});

// Las secciones con tabla, listas y gráficas son tarjetas blancas lisas
const SECCIONES = [
  "AdminSolicitudes",
  "AdminUsuarios",
  "AdminSugerencias",
  "AdminPagosTabla",
  "AdminPagos",
  "AdminPagosMeses",
  "AdminPagosBarras",
  "AdminCuidadores",
  "AdminValoraciones",
  "AdminBarras",
];
const estilosTabla = readFileSync("src/styles/adminTabla.css", "utf-8");

describe("Panel de administración · secciones", () => {
  test.each(SECCIONES)("%s lleva la clase admin-panel y su color de sección", (nombre) => {
    const codigo = readFileSync(`src/components/admin/${nombre}.vue`, "utf-8");
    const plantilla = codigo.slice(codigo.indexOf("<template>"), codigo.indexOf("</template>"));

    expect(plantilla).toContain("admin-panel");
    expect(codigo).toContain("--admin-color:");
  });

  test.each(SECCIONES)("%s ya no pinta la caja de blanco liso por su cuenta", (nombre) => {
    const codigo = readFileSync(`src/components/admin/${nombre}.vue`, "utf-8");
    const estilo = codigo.slice(codigo.indexOf("<style"));
    const primeraRegla = estilo.slice(estilo.indexOf("{"), estilo.indexOf("}"));

    expect(primeraRegla).not.toContain("--color-white");
    expect(primeraRegla).not.toContain("box-shadow");
  });

  test("admin-panel es una tarjeta blanca lisa: sin cristal, sin degradado ni animación", () => {
    const bloque = estilosTabla.slice(
      estilosTabla.indexOf(".admin-panel {"),
      estilosTabla.indexOf(".admin-panel h2"),
    );

    expect(bloque).toContain("background-color: var(--color-white)");
    expect(bloque).toContain("border: 1px solid var(--color-border)");
    expect(bloque).not.toContain("backdrop-filter");
    expect(bloque).not.toContain("gradient");
    expect(bloque).not.toContain("animation");
  });

  test("las tablas del panel tienen cabecera con color y filas que se iluminan", () => {
    expect(estilosTabla).toContain(".admin-panel .admin-tabla th {");
    expect(estilosTabla).toContain(".admin-panel .admin-tabla tbody tr:hover td");
  });

  test("cada fila de las tablas es una tarjeta suelta con hueco entre ellas", () => {
    expect(estilosTabla).toContain("border-spacing: 0 10px");
    expect(estilosTabla).toContain(".admin-panel .admin-tabla td:first-child {");
    expect(estilosTabla).toContain("border-left: 5px solid var(--admin-color");
    expect(estilosTabla).not.toContain("rgba(255, 255, 255");
  });
});
