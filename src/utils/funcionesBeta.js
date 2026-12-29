// Interruptores de la beta pública: lo que está desactivado no se borra, solo se esconde.
// MENORES_ACTIVOS: grupos de edad de menores (bebés, niños y adolescentes) y certificado
// de antecedentes. Para volver a activarlos basta con ponerlo en true.
export const MENORES_ACTIVOS = false;

// Códigos de los grupos que se esconden mientras MENORES_ACTIVOS sea false
export const GRUPOS_DE_MENORES = ["BEBES", "NINOS", "ADOLESCENTES"];

// PAGOS_ACTIVOS: pagos y precios. En la beta la web es gratuita: se esconden los pagos, los
// precios y las estimaciones, pero no se borra nada.
export const PAGOS_ACTIVOS = false;

// PEDIR_NOMBRE_PERSONA: si se pregunta el nombre de pila de la persona cuidada en la solicitud.
// En la beta no se pregunta (minimización de datos): se envía un texto fijo.
export const PEDIR_NOMBRE_PERSONA = false;

// Nombre que se envía cuando no se pregunta: "Persona cuidada", o "Persona 1", "Persona 2"...
// si hay varias, para que se distingan en la tarjeta
export function nombreGenerico(indice, total) {
  if (total > 1) {
    return "Persona " + (indice + 1);
  }
  return "Persona cuidada";
}

// SEXO_ACTIVO: si la persona cuidadora puede indicar su sexo en el perfil. En la beta no se pide
// (minimización de datos): no hay búsqueda por sexo y el dato no se enseña a nadie.
export const SEXO_ACTIVO = false;

// VERIFICACIONES_ACTIVAS: si se puede pedir la verificación del perfil (referencia de titulación).
// En la beta se esconde: revisar referencias supone tratar más datos y tener a alguien que las revise.
export const VERIFICACIONES_ACTIVAS = false;

// SINCRONIZAR_CALENDARIO_ACTIVO: vincular un calendario externo por su dirección privada, que el servidor
// lee solo cada 15 minutos. En la beta se esconde: obliga a guardar una dirección secreta de otra cuenta
// y a hacer lecturas automáticas. Importar un archivo .ics sigue disponible (solo guarda fechas y horas).
export const SINCRONIZAR_CALENDARIO_ACTIVO = false;
