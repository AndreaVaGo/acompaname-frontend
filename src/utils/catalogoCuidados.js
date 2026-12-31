// Catálogo de cuidados: lo usan tanto los servicios en los que una persona cuidadora
// tiene experiencia como las necesidades de cuidado de la persona cuidada.
// "codigo" es lo que se guarda en la base de datos y "nombre" lo que se ve en pantalla.
// Las etiquetas se ven igual en todas las pantallas (ver EtiquetaCuidado.vue), por eso aquí no hay iconos ni colores.
// Todos están pensados para acompañar a alguien enfermo o dependiente, en el hospital o en casa.
export const CUIDADOS = [
  { codigo: "movilidad", nombre: "Movilidad reducida" },
  { codigo: "cognitivo", nombre: "Deterioro cognitivo" },
  { codigo: "medicacion", nombre: "Medicación" },
  { codigo: "higiene", nombre: "Higiene personal" },
  { codigo: "alimentacion", nombre: "Alimentación" },
  { codigo: "nocturno", nombre: "Acompañamiento nocturno" },
  { codigo: "paliativos", nombre: "Cuidados paliativos" },
  { codigo: "domicilio", nombre: "Ayuda a domicilio" },
  { codigo: "acompanamiento", nombre: "Acompañamiento general" },
  { codigo: "traslados", nombre: "Traslados y citas médicas" },
];

// Devuelve el cuidado completo a partir del código, o undefined si no existe
export function buscarCuidado(codigo) {
  return CUIDADOS.find((cuidado) => cuidado.codigo === codigo);
}

// Devuelve el nombre que se ve en pantalla a partir del código
export function nombreCuidado(codigo) {
  for (const cuidado of CUIDADOS) {
    if (cuidado.codigo === codigo) {
      return cuidado.nombre;
    }
  }
  return codigo;
}