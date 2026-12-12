import { describe, test, expect } from "vitest";
import { TAREAS, buscarNecesidad } from "@/utils/catalogoTareas";
import { PALETA } from "@/utils/paletaEtiquetas";

describe("catalogoTareas", () => {
  test("hay 6 tareas con código, nombre, icono y color de la paleta", () => {
    expect(TAREAS).toHaveLength(6);
    for (const tarea of TAREAS) {
      expect(tarea.codigo).toBeTruthy();
      expect(tarea.nombre).toBeTruthy();
      expect(tarea.icono).toBeTruthy();
      expect(PALETA[tarea.color]).toBeDefined();
    }
  });

  test("los códigos no se repiten", () => {
    const codigos = TAREAS.map((tarea) => tarea.codigo);
    expect(new Set(codigos).size).toBe(codigos.length);
  });

  test("ninguna tarea nombra una enfermedad ni un diagnóstico", () => {
    const texto = TAREAS.map((tarea) => tarea.nombre).join(" ").toLowerCase();
    for (const palabra of ["deterioro", "paliativ", "demencia", "alzheimer", "diabetes", "movilidad reducida"]) {
      expect(texto).not.toContain(palabra);
    }
  });

  test("buscarNecesidad encuentra las tareas nuevas", () => {
    expect(buscarNecesidad("rutinas").nombre).toBe("Rutinas del día");
  });

  test("buscarNecesidad sigue entendiendo los códigos de las solicitudes antiguas", () => {
    expect(buscarNecesidad("movilidad").nombre).toBe("Movilidad reducida");
    expect(buscarNecesidad("higiene").nombre).toBe("Higiene personal");
  });

  test("un código desconocido devuelve undefined", () => {
    expect(buscarNecesidad("no-existe")).toBeUndefined();
  });
});
