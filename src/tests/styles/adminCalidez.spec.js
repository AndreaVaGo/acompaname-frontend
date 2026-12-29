import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// Toques de calidez del panel de administración, como en el prototipo
const usuarios = readFileSync("src/components/admin/AdminUsuarios.vue", "utf-8");
const tarjetas = readFileSync("src/components/admin/AdminTarjetas.vue", "utf-8");
const vista = readFileSync("src/views/admin/AdminView.vue", "utf-8");

describe("Panel de administración · calidez", () => {
  test("la lista de usuarios lleva un avatar con la inicial, dibujado con CSS y sin leerse dos veces", () => {
    expect(usuarios).toContain(":data-inicial=");
    expect(usuarios).toContain("content: attr(data-inicial) / \"\"");
    expect(usuarios).toMatch(/\.admin-usuarios__nombre\[data-color="azul"\]::before\s*\{[^}]*var\(--color-accent-dark\)/);
  });

  test("las tarjetas de cifras alternan fondo azul claro y ocre claro", () => {
    expect(tarjetas).toMatch(/--azul\s*\{\s*background-color: var\(--color-info-bg\)/);
    expect(tarjetas).toMatch(/--coral\s*\{\s*background-color: var\(--color-accent-bg\)/);
  });

  test("la cabecera saluda según la hora", () => {
    expect(vista).toContain("{{ saludo }}");
    expect(vista).toContain('"Buenos días"');
    expect(vista).toContain('"Buenas tardes"');
    expect(vista).toContain('"Buenas noches"');
  });

  test("los mensajes vacíos explican cuándo aparecerá algo", () => {
    const valoraciones = readFileSync("src/components/admin/AdminValoraciones.vue", "utf-8");
    const cuidadores = readFileSync("src/components/admin/AdminCuidadores.vue", "utf-8");

    expect(valoraciones).toContain("aparecerán aquí");
    expect(cuidadores).toContain("Todavía no hay personas cuidadoras valoradas.");
  });
});
