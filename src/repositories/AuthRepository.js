import Repository, { API_URL, lanzarError } from "./Repository";

export default class AuthRepository extends Repository {
  constructor() {
    super(API_URL);
  }

  // Devuelve los datos de la persona y el token que enviará en cada petición
  // captchaToken solo se envía si el CAPTCHA está activado (si es undefined, JSON.stringify lo omite)
  async login(email, password, captchaToken) {
    const response = await fetch(`${this.uri}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, captchaToken }),
    });
    // true: el 401 del login es "email o contraseña mal", no una sesión caducada
    if (!response.ok) {
      await lanzarError(response, "Credenciales incorrectas", true);
    }
    return await response.json();
  }

  // Segundo paso del login: envía el desafío que dio el login y el código que llegó por correo.
  // Si valen, devuelve lo mismo que un login normal (datos de la persona y token)
  async verificarCodigo(desafio, codigo) {
    const response = await fetch(`${this.uri}/login/verificar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ desafio, codigo }),
    });
    // true: es una ruta pública, un 401 aquí nunca es una sesión caducada
    if (!response.ok) {
      await lanzarError(response, "Código incorrecto", true);
    }
    return await response.json();
  }

  // Entra a la demostración con un clic: el servidor da la sesión de una cuenta de demostración
  // (tipo: "FAMILIA" o "CUIDADOR") y la contraseña no sale nunca del servidor.
  // Devuelve lo mismo que un login normal. Si la demostración está apagada en el servidor, contesta 404
  async iniciarSesionDemo(tipo) {
    const response = await fetch(`${this.uri}/demo/sesion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo }),
    });
    // true: es una ruta pública, un 401 aquí nunca es una sesión caducada
    if (!response.ok) {
      await lanzarError(response, "No se pudo entrar a la demostración", true);
    }
    return await response.json();
  }

  async register(usuarioData) {
    return this.post("/usuarios", usuarioData);
  }

  // Pide el enlace para recuperar la contraseña. El servidor contesta siempre lo mismo,
  // exista o no el correo, y devuelve un texto (no un JSON)
  async olvidePassword(email) {
    const response = await fetch(`${this.uri}/olvide-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    // true: es una ruta pública, un 401 aquí nunca es una sesión caducada
    if (!response.ok) {
      await lanzarError(response, "No se pudo pedir el enlace", true);
    }
    return await response.text();
  }

  // Pone la contraseña nueva usando el token del enlace. Si va bien, el servidor
  // contesta 204 (sin cuerpo), así que no hay nada que leer
  async restablecerPassword(token, passwordNueva) {
    const response = await fetch(`${this.uri}/restablecer-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, passwordNueva }),
    });
    if (!response.ok) {
      await lanzarError(response, "No se pudo cambiar la contraseña", true);
    }
  }

  // Confirma el correo con el token del enlace que llegó al registrarse (ACOM-266).
  // Si va bien, el servidor contesta 204 (sin cuerpo)
  async confirmarEmail(token) {
    const response = await fetch(`${this.uri}/confirmar-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    // true: es una ruta pública, un 401 aquí nunca es una sesión caducada
    if (!response.ok) {
      await lanzarError(response, "No se pudo confirmar el correo", true);
    }
  }

  // Pide otro enlace de confirmación. El servidor contesta siempre lo mismo,
  // exista o no el correo, y devuelve un texto (no un JSON)
  async reenviarConfirmacion(email) {
    const response = await fetch(`${this.uri}/reenviar-confirmacion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      await lanzarError(response, "No se pudo reenviar el correo", true);
    }
    return await response.text();
  }
}
