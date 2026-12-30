import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Orden por el nombre de la columna, botón «Todos» en azul marino y correo a la derecha en móvil
const filtros = readFileSync("src/components/admin/AdminFiltros.vue", "utf-8");
const usuarios = readFileSync("src/components/admin/AdminUsuarios.vue", "utf-8");
const cabecera = readFileSync("src/components/admin/AdminCabeceraOrden.vue", "utf-8");

describe("Panel de administración · orden, filtros y móvil", () => {
  test("la cabecera de la tabla ordena al pulsar el nombre y lleva una sola flecha", () => {
    expect(cabecera).toContain('class="admin-cabecera-orden__boton"');
    expect(cabecera).not.toContain("data-direccion");
  });

  test("el botón «Todos» de los cuatro listados usa el azul marino", () => {
    const listados = ["AdminUsuarios", "AdminSolicitudes", "AdminPagosTabla", "AdminSugerencias"];
    for (const listado of listados) {
      const codigo = readFileSync("src/components/admin/" + listado + ".vue", "utf-8");
      expect(codigo).toMatch(/valor: "", nombre: "Tod[oa]s", color: "marino"/);
    }
  });

  test("el color marino usa el azul de la marca y el fondo azul suave", () => {
    expect(filtros).toMatch(/--marino\s*\{[^}]*--letra:\s*var\(--color-accent-dark\)[^}]*--fondo:\s*var\(--color-info-bg\)/);
  });

  test("el número del botón activo se lee: la letra blanca no se pisa con la del color", () => {
    expect(filtros).toMatch(/--marino:not\(\.admin-filtros__boton--activo\) \.admin-filtros__cuenta/);
    expect(filtros).not.toMatch(/\n\.admin-filtros__boton--marino \.admin-filtros__cuenta/);
  });

  test("las píldoras de tipo de cuidado y el título de Sugerencias no llevan iconos", () => {
    const solicitudes = readFileSync("src/components/admin/AdminSolicitudes.vue", "utf-8");
    const pagos = readFileSync("src/components/admin/AdminPagosTabla.vue", "utf-8");
    const sugerencias = readFileSync("src/components/admin/AdminSugerencias.vue", "utf-8");
    const pildora = readFileSync("src/components/admin/AdminPildora.vue", "utf-8");

    expect(solicitudes).not.toContain("data-icono");
    expect(pagos).not.toContain("data-icono");
    expect(pildora).not.toContain("data-icono");
    expect(sugerencias).not.toContain("<svg");
  });

  test("en el móvil el correo va a la derecha, como el resto de valores", () => {
    expect(usuarios).toMatch(/\.admin-usuarios__celda-email\s*\{\s*min-width:\s*0;\s*text-align:\s*right/);
    expect(usuarios).not.toContain("align-items: flex-start");
  });
});
