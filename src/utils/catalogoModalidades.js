// Etiquetas que no son servicios ni titulaciones pero que se ven con el mismo estilo:
//  - MODALIDADES: dónde cuida la persona (en el hospital, a domicilio o en los dos sitios)
//  - EXTRAS: datos sueltos de su ficha (disponible ahora, vehículo propio)
// "codigo" de las modalidades es lo que viaja al back (tipoCuidado)
export const MODALIDADES = [
  { codigo: "hospitalario", nombre: "Hospitalario" },
  { codigo: "domicilio", nombre: "A domicilio" },
  { codigo: "ambos", nombre: "Hospital y domicilio" },
];

export const EXTRAS = [
  { codigo: "disponible", nombre: "Disponible ahora" },
  { codigo: "vehiculo", nombre: "Vehículo propio" },
];

// Devuelve la modalidad completa a partir del código (o undefined si no existe)
export function buscarModalidad(codigo) {
  return MODALIDADES.find((modalidad) => modalidad.codigo === codigo);
}

// Un cuidador sin tipo indicado, o con uno desconocido, cuida en los dos sitios
export function codigoModalidad(tipoCuidado) {
  return buscarModalidad(tipoCuidado) ? tipoCuidado : "ambos";
}

// Devuelve el dato suelto completo a partir del código (o undefined si no existe)
export function buscarExtra(codigo) {
  return EXTRAS.find((extra) => extra.codigo === codigo);
}
