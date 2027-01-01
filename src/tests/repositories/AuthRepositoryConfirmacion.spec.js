import { describe, test, expect, vi, afterEach } from "vitest";
import AuthRepository from "../../repositories/AuthRepository";

const API = "http://localhost:8080/api/v1";

function respuestaCorrecta(status, texto) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: status,
    json: async () => {
      throw new Error("Esta respuesta no trae JSON");
    },
    text: async () => texto,
  });
}

function respuestaConError(status, texto) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status: status,
    json: async () => ({}),
    text: async () => texto,
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe("AuthRepository: confirmarEmail", () => {
  test("envía el token con POST a /confirmar-email", async () => {
    const fetchFalso = respuestaCorrecta(204, "");

    await new AuthRepository().confirmarEmail("abc");

    expect(fetchFalso.mock.calls[0][0]).toBe(`${API}/confirmar-email`);
    expect(fetchFalso.mock.calls[0][1].method).toBe("POST");
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({ token: "abc" });
  });

  test("lanza un error con el código y el motivo si el enlace no vale", async () => {
    respuestaConError(400, "El enlace no es válido o ha caducado. Pide uno nuevo.");

    try {
      await new AuthRepository().confirmarEmail("malo");
      expect.unreachable("tenía que lanzar un error");
    } catch (error) {
      expect(error.status).toBe(400);
      expect(error.detalle).toBe("El enlace no es válido o ha caducado. Pide uno nuevo.");
    }
  });
});

describe("AuthRepository: reenviarConfirmacion", () => {
  test("envía el email con POST a /reenviar-confirmacion y devuelve el texto del servidor", async () => {
    const fetchFalso = respuestaCorrecta(202, "Si el correo está registrado y pendiente de confirmar, te hemos enviado un enlace nuevo");

    const texto = await new AuthRepository().reenviarConfirmacion("ana@test.com");

    expect(fetchFalso.mock.calls[0][0]).toBe(`${API}/reenviar-confirmacion`);
    expect(fetchFalso.mock.calls[0][1].method).toBe("POST");
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({ email: "ana@test.com" });
    expect(texto).toContain("te hemos enviado un enlace nuevo");
  });

  test("no envía la cabecera Authorization aunque haya un token guardado", async () => {
    sessionStorage.setItem("token", "token-viejo");
    const fetchFalso = respuestaCorrecta(202, "ok");

    await new AuthRepository().reenviarConfirmacion("ana@test.com");

    expect(fetchFalso.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  test("lanza un error con el código si el servidor responde con error", async () => {
    respuestaConError(429, "Demasiados intentos");

    try {
      await new AuthRepository().reenviarConfirmacion("ana@test.com");
      expect.unreachable("tenía que lanzar un error");
    } catch (error) {
      expect(error.status).toBe(429);
    }
  });
});
