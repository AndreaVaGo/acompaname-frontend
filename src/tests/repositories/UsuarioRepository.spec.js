import { describe, test, expect, vi, afterEach } from "vitest";
import UsuarioRepository from "../../repositories/UsuarioRepository";

function prepararFetch(respuesta) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => respuesta,
  });
}

describe("UsuarioRepository", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("getById pide el usuario al backend", async () => {
    const fetchFalso = prepararFetch({ id: 5, nombre: "Ana" });
    const repository = new UsuarioRepository();

    const usuario = await repository.getById(5);

    expect(fetchFalso.mock.calls[0][0]).toBe(
      "http://localhost:8080/api/v1/usuarios/5"
    );
    expect(usuario.nombre).toBe("Ana");
  });

  test("cambiarPassword envía las dos contraseñas con PATCH", async () => {
    const fetchFalso = prepararFetch({});
    const repository = new UsuarioRepository();

    await repository.cambiarPassword(5, "actual1234", "nueva12345");

    expect(fetchFalso.mock.calls[0][0]).toBe(
      "http://localhost:8080/api/v1/usuarios/5/password"
    );
    expect(fetchFalso.mock.calls[0][1].method).toBe("PATCH");
    expect(fetchFalso.mock.calls[0][1].body).toBe(
      JSON.stringify({
        passwordActual: "actual1234",
        passwordNueva: "nueva12345",
      })
    );
  });

  test("cambiarPassword lanza un error si el backend responde con fallo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
    const repository = new UsuarioRepository();

    let mensaje = "";
    try {
      await repository.cambiarPassword(5, "mala", "nueva12345");
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toBe("Error al cambiar la contraseña");
  });

  test("cambiarPassword guarda en el error el código y el motivo del servidor", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 400,
      text: async () => "La contraseña actual no es correcta",
    });
    const repository = new UsuarioRepository();

    let fallo = null;
    try {
      await repository.cambiarPassword(5, "mala", "nueva12345");
    } catch (error) {
      fallo = error;
    }

    expect(fallo.status).toBe(400);
    expect(fallo.detalle).toBe("La contraseña actual no es correcta");
  });

  test("cerrarSesiones llama a POST /usuarios/{id}/cerrar-sesiones (ACOM-265)", async () => {
    const fetchFalso = prepararFetch({});
    const repository = new UsuarioRepository();

    await repository.cerrarSesiones(5);

    expect(fetchFalso.mock.calls[0][0]).toBe(
      "http://localhost:8080/api/v1/usuarios/5/cerrar-sesiones"
    );
    expect(fetchFalso.mock.calls[0][1].method).toBe("POST");
  });

  test("cerrarSesiones lanza un error si el backend responde con fallo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
    const repository = new UsuarioRepository();

    let mensaje = "";
    try {
      await repository.cerrarSesiones(5);
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toBe("Error al cerrar las sesiones");
  });

  test("eliminar llama a DELETE /usuarios/{id}", async () => {
    const fetchFalso = prepararFetch({});
    const repository = new UsuarioRepository();

    await repository.eliminar(5);

    expect(fetchFalso.mock.calls[0][0]).toBe("http://localhost:8080/api/v1/usuarios/5");
    expect(fetchFalso.mock.calls[0][1].method).toBe("DELETE");
  });

  test("eliminar lanza un error si el backend responde con fallo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
    const repository = new UsuarioRepository();

    let mensaje = "";
    try {
      await repository.eliminar(5);
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toBe("Error al eliminar la cuenta");
  });

  test("descargarMisDatos pide GET /usuarios/{id}/mis-datos y devuelve el json (ACOM-267)", async () => {
    const fetchFalso = prepararFetch({ cuenta: { nombre: "Ana" } });
    const repository = new UsuarioRepository();

    const datos = await repository.descargarMisDatos(5);

    expect(fetchFalso.mock.calls[0][0]).toBe(
      "http://localhost:8080/api/v1/usuarios/5/mis-datos"
    );
    expect(datos.cuenta.nombre).toBe("Ana");
  });

  test("descargarMisDatos lanza un error si el backend responde con fallo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
    const repository = new UsuarioRepository();

    let mensaje = "";
    try {
      await repository.descargarMisDatos(5);
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toBe("Error al descargar tus datos");
  });

  test("actualizarContacto envía nombre, email y teléfono con PATCH", async () => {
    const fetchFalso = prepararFetch({ id: 5, nombre: "Ana Nueva" });
    const repository = new UsuarioRepository();

    const usuario = await repository.actualizarContacto(
      5,
      "Ana Nueva",
      "nueva@test.com",
      "699000111"
    );

    expect(fetchFalso.mock.calls[0][0]).toBe(
      "http://localhost:8080/api/v1/usuarios/5/contacto"
    );
    expect(fetchFalso.mock.calls[0][1].method).toBe("PATCH");
    expect(fetchFalso.mock.calls[0][1].body).toBe(
      JSON.stringify({
        nombre: "Ana Nueva",
        email: "nueva@test.com",
        telefono: "699000111",
      })
    );
    expect(usuario.nombre).toBe("Ana Nueva");
  });

  test("actualizarContacto lanza un error si el backend responde con fallo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false });
    const repository = new UsuarioRepository();

    let mensaje = "";
    try {
      await repository.actualizarContacto(5, "Ana", "repetido@test.com", "600");
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toBe("Error al actualizar los datos");
  });

  test("actualizarContacto guarda en el error el código y el motivo del servidor", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 409,
      text: async () => "Ya existe un usuario con ese email",
    });
    const repository = new UsuarioRepository();

    let fallo = null;
    try {
      await repository.actualizarContacto(5, "Ana", "repetido@test.com", "600");
    } catch (error) {
      fallo = error;
    }

    expect(fallo.status).toBe(409);
    expect(fallo.detalle).toBe("Ya existe un usuario con ese email");
  });
});