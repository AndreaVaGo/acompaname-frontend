import Repository, { API_URL, lanzarError } from "./Repository";

export default class UsuarioRepository extends Repository {
  constructor() {
    super(API_URL);
  }

  async getById(id) {
    return this.get(`/usuarios/${id}`);
  }

  async cambiarPassword(id, passwordActual, passwordNueva) {
    const response = await fetch(`${this.uri}/usuarios/${id}/password`, {
      method: "PATCH",
      headers: this.getHeaders(),
      body: JSON.stringify({ passwordActual, passwordNueva }),
    });
    // El backend responde 204 (sin cuerpo), así que no hay json que leer
    if (!response.ok) await lanzarError(response, "Error al cambiar la contraseña");
  }

  async cerrarSesiones(id) {
    const response = await fetch(`${this.uri}/usuarios/${id}/cerrar-sesiones`, {
      method: "POST",
      headers: this.getHeaders(),
    });
    // El backend responde 204 (sin cuerpo)
    if (!response.ok) await lanzarError(response, "Error al cerrar las sesiones");
  }

  // Derecho de supresión: el servidor anonimiza la cuenta (204, sin cuerpo)
  async eliminar(id) {
    const response = await fetch(`${this.uri}/usuarios/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    });
    if (!response.ok) await lanzarError(response, "Error al eliminar la cuenta");
  }

  // ACOM-267: todos los datos de la cuenta, para que la persona pueda guardarlos
  async descargarMisDatos(id) {
    const response = await fetch(`${this.uri}/usuarios/${id}/mis-datos`, {
      headers: this.getHeaders(),
    });
    if (!response.ok) await lanzarError(response, "Error al descargar tus datos");
    return response.json();
  }

  async actualizarContacto(id, nombre, email, telefono) {
    const response = await fetch(`${this.uri}/usuarios/${id}/contacto`, {
      method: "PATCH",
      headers: this.getHeaders(),
      body: JSON.stringify({ nombre, email, telefono }),
    });
    if (!response.ok) await lanzarError(response, "Error al actualizar los datos");
    return response.json();
  }
}