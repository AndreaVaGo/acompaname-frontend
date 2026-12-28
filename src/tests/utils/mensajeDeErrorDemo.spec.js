import { describe, test, expect } from "vitest";
import {
  mensajeDeError,
  esAccionDeDemo,
  MENSAJE_ACCION_DE_DEMO,
} from "../../utils/mensajeDeError";

function errorCon(status, detalle) {
  const error = new Error("fallo");
  error.status = status;
  error.detalle = detalle;
  return error;
}

const AVISO_DEL_SERVIDOR = "Esta acción no está disponible en la cuenta de demostración.";

// ACOM-310: las acciones limitadas de la cuenta de demostración se explican, no se muestran como un fallo
describe("mensajeDeError · cuenta de demostración", () => {
  test("reconoce el 403 de la demostración por el texto que da el servidor", () => {
    expect(esAccionDeDemo(errorCon(403, AVISO_DEL_SERVIDOR))).toBe(true);
  });

  test("un 403 normal (falta de permisos) no es de la demostración", () => {
    expect(esAccionDeDemo(errorCon(403, "Acceso denegado"))).toBe(false);
    expect(esAccionDeDemo(errorCon(403, ""))).toBe(false);
  });

  test("otro código con el mismo texto tampoco lo es", () => {
    expect(esAccionDeDemo(errorCon(500, AVISO_DEL_SERVIDOR))).toBe(false);
  });

  test("sin error no hay nada que reconocer", () => {
    expect(esAccionDeDemo(undefined)).toBe(false);
    expect(esAccionDeDemo(null)).toBe(false);
  });

  test("el mensaje explica que es una limitación y no un error", () => {
    expect(MENSAJE_ACCION_DE_DEMO).toContain("no está disponible en la cuenta de demostración");
    expect(MENSAJE_ACCION_DE_DEMO).toContain("crea tu propia cuenta");
  });

  test("da solo el aviso, sin el texto de fallo del contexto", () => {
    const mensaje = mensajeDeError(errorCon(403, AVISO_DEL_SERVIDOR), "No se pudo guardar el perfil.");

    expect(mensaje).toBe(MENSAJE_ACCION_DE_DEMO);
    expect(mensaje).not.toContain("No se pudo");
    expect(mensaje).not.toContain("No tienes permiso");
  });

  test("un 403 normal sigue diciendo que no hay permiso", () => {
    const mensaje = mensajeDeError(errorCon(403, "Acceso denegado"), "No se pudo guardar.");

    expect(mensaje).toBe("No se pudo guardar. No tienes permiso para hacer esto.");
  });
});
