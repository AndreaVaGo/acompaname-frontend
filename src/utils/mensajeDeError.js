// Convierte el error de una petición en un texto claro para la persona que usa la app.
// contexto es lo que se intentaba hacer (por ejemplo "No se pudo enviar la solicitud.")
// y se le añade el motivo según el código HTTP del error.

// Añade el punto final si el texto del servidor no lo trae
function conPunto(texto) {
  if (texto.endsWith(".")) {
    return texto;
  }
  return texto + ".";
}

// ACOM-310: en la cuenta de demostración el servidor rechaza (403) algunas acciones y lo explica en su
// respuesta. No es un fallo ni falta de permisos: es una limitación de la demostración, y así se cuenta
export function esAccionDeDemo(error) {
  return Boolean(
    error && error.status === 403 && error.detalle && error.detalle.includes("cuenta de demostración"),
  );
}

export const MENSAJE_ACCION_DE_DEMO =
  "Esta acción no está disponible en la cuenta de demostración. Es solo para enseñar la web: crea tu propia cuenta para usarla.";

function motivoDe(error) {
  const status = error.status;

  if (status === 400) {
    return "Los datos enviados no son correctos.";
  }
  if (status === 401) {
    return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
  }
  if (status === 403) {
    return "No tienes permiso para hacer esto.";
  }
  if (status === 404) {
    return "No se ha encontrado lo que buscas.";
  }
  if (status === 409) {
    // El servidor explica el conflicto (por ejemplo, otro servicio aceptado en esas fechas)
    if (error.detalle) {
      return conPunto(error.detalle);
    }
    return "Esta acción entra en conflicto con otra ya existente.";
  }
  // 429: demasiados intentos seguidos (el servidor limita el login y el registro)
  if (status === 429) {
    // El servidor dice cuánto hay que esperar (un minuto por IP, o más si se bloquea una cuenta)
    if (error.detalle) {
      return conPunto(error.detalle);
    }
    return "Demasiados intentos. Espera un minuto y vuelve a intentarlo.";
  }
  if (status >= 500) {
    return "Ha ocurrido un error en el servidor. Inténtalo más tarde.";
  }
  // Sin código HTTP: fetch falla con un TypeError cuando no llega al servidor
  if (status === undefined && error instanceof TypeError) {
    return "No se pudo conectar con el servidor.";
  }
  return "";
}

export function mensajeDeError(error, contexto) {
  // Se da solo el aviso, sin el "No se pudo..." del contexto: no ha fallado nada
  if (esAccionDeDemo(error)) {
    return MENSAJE_ACCION_DE_DEMO;
  }
  let motivo = "";
  if (error) {
    motivo = motivoDe(error);
  }
  if (!contexto) {
    return motivo;
  }
  if (!motivo) {
    return contexto;
  }
  return `${contexto} ${motivo}`;
}