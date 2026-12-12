// Tareas de ayuda que puede pedir la familia al solicitar un servicio (ACOM-279).
// Describen lo que hará la persona cuidadora, no la enfermedad de quien recibe el cuidado:
// así se piden menos datos de salud. "codigo" es lo que se guarda en la base de datos.
// "color" es uno de la paleta de paletaEtiquetas.js.
import { buscarCuidado } from "@/utils/catalogoCuidados";

export const TAREAS = [
  { codigo: "compania", nombre: "Compañía y estimulación", icono: "💬", color: "coral" },
  { codigo: "supervision", nombre: "Supervisión y presencia", icono: "👀", color: "indigo" },
  { codigo: "rutinas", nombre: "Rutinas del día", icono: "⏰", color: "verde" },
  { codigo: "movimiento", nombre: "Moverse y pasear", icono: "🚶", color: "azul" },
  { codigo: "casa", nombre: "Ayuda en casa", icono: "🏠", color: "marron" },
  { codigo: "citas", nombre: "Acompañar a citas o pruebas", icono: "📅", color: "oliva" },
];

// Busca una necesidad guardada en una solicitud: primero entre las tareas nuevas y,
// si no está, en el catálogo antiguo (las solicitudes antiguas guardaron "movilidad", "higiene"...)
export function buscarNecesidad(codigo) {
  return TAREAS.find((tarea) => tarea.codigo === codigo) || buscarCuidado(codigo);
}
