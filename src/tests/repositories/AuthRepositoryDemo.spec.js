import { describe, test, expect, vi, afterEach } from "vitest";
import AuthRepository from "../../repositories/AuthRepository";

function prepararFetch(respuesta) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({}),
    text: async () => "",
    ...respuesta,
  });
}

// ACOM-310: entrar a la demostración con un clic
describe("AuthRepository · demostración", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  test("iniciarSesionDemo envía el tipo a /demo/sesion", async () => {
    const fetchFalso = prepararFetch({
      json: async () => ({ id: 7, username: "familia@demo.invalid", roles: "FAMILIA", token: "t" }),
    });

    const datos = await new AuthRepository().iniciarSesionDemo("FAMILIA");

    expect(fetchFalso.mock.calls[0][0]).toContain("/demo/sesion");
    expect(fetchFalso.mock.calls[0][1].method).toBe("POST");
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({ tipo: "FAMILIA" });
    expect(datos.token).toBe("t");
  });

  test("no envía ninguna contraseña", async () => {
    const fetchFalso = prepararFetch({ json: async () => ({}) });

    await new AuthRepository().iniciarSesionDemo("CUIDADOR");

    const cuerpo = fetchFalso.mock.calls[0][1].body;
    expect(cuerpo).not.toContain("password");
    expect(JSON.parse(cuerpo)).toEqual({ tipo: "CUIDADOR" });
  });

  test("lanza el error con su código si la demostración está apagada (404)", async () => {
    prepararFetch({ ok: false, status: 404 });

    await expect(new AuthRepository().iniciarSesionDemo("FAMILIA")).rejects.toMatchObject({
      status: 404,
    });
  });

  test("un 401 no borra la sesión ni redirige: es una ruta pública", async () => {
    sessionStorage.setItem("token", "otro-token");
    prepararFetch({ ok: false, status: 401 });

    await expect(new AuthRepository().iniciarSesionDemo("FAMILIA")).rejects.toMatchObject({
      status: 401,
    });
    expect(sessionStorage.getItem("token")).toBe("otro-token");
  });

  test("lanza el error con su código si hay demasiados intentos (429)", async () => {
    prepararFetch({ ok: false, status: 429, text: async () => "Demasiados intentos" });

    await expect(new AuthRepository().iniciarSesionDemo("FAMILIA")).rejects.toMatchObject({
      status: 429,
      detalle: "Demasiados intentos",
    });
  });
});
