import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";

// ACOM-195: cabeceras de seguridad HTTP del front (las aplica Cloudflare Pages desde public/_headers)
// Las rutas son desde la carpeta del proyecto, como en los otros tests que leen archivos
const texto = readFileSync("public/_headers", "utf-8");

// Devuelve el valor de una cabecera (la línea "Nombre: valor"), o undefined si no está
function cabecera(nombre) {
  const linea = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.toLowerCase().startsWith(nombre.toLowerCase() + ":"));
  return linea ? linea.slice(nombre.length + 1).trim() : undefined;
}

describe("Cabeceras de seguridad del front", () => {
  test("se aplican a todas las rutas", () => {
    expect(texto).toMatch(/^\/\*\s*$/m);
  });

  test("tiene nosniff, política de referrer y HSTS", () => {
    expect(cabecera("X-Content-Type-Options")).toBe("nosniff");
    expect(cabecera("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(cabecera("Strict-Transport-Security")).toMatch(/max-age=\d+/);
  });

  test("no se puede meter la web dentro de otra página", () => {
    expect(cabecera("X-Frame-Options")).toBe("DENY");
    expect(cabecera("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  });

  test("el permiso de ubicación solo es para la propia web y no hay cámara ni micrófono", () => {
    const permisos = cabecera("Permissions-Policy");
    expect(permisos).toContain("geolocation=(self)");
    expect(permisos).toContain("camera=()");
    expect(permisos).toContain("microphone=()");
  });

  test("la política de contenido es cerrada por defecto", () => {
    const csp = cabecera("Content-Security-Policy");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
  });

  test("la política deja cargar Turnstile y las llamadas al back", () => {
    const csp = cabecera("Content-Security-Policy");
    expect(csp).toMatch(/script-src[^;]*https:\/\/challenges\.cloudflare\.com/);
    expect(csp).toMatch(/frame-src[^;]*https:\/\/challenges\.cloudflare\.com/);
    expect(csp).toMatch(/connect-src[^;]*https:\/\/\*\.onrender\.com/);
  });

  test("los scripts no permiten código en línea ni eval", () => {
    const script = cabecera("Content-Security-Policy").match(/script-src[^;]*/)[0];
    expect(script).not.toContain("unsafe-inline");
    expect(script).not.toContain("unsafe-eval");
  });
});
