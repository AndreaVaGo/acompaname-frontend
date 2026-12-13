import { describe, test, expect } from "vitest";
import { EMAIL_CONTACTO } from "../../utils/contacto";

// Mientras el correo real no exista, EMAIL_CONTACTO es un marcador (sin "@").
// Cuando se ponga el real, el componente EnlaceContacto lo enseñará como enlace de correo.
describe("EMAIL_CONTACTO", () => {
  test("tiene un texto para enseñar en las páginas legales", () => {
    expect(typeof EMAIL_CONTACTO).toBe("string");
    expect(EMAIL_CONTACTO.trim().length).toBeGreaterThan(0);
  });
});
