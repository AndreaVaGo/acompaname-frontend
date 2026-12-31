import { describe, test, expect } from "vitest";
import { CUIDADOS, buscarCuidado } from "../../utils/catalogoCuidados";
import { TITULACIONES } from "../../utils/catalogoTitulaciones";
import { GRUPOS } from "../../utils/catalogoGrupos";
import { MODALIDADES, EXTRAS } from "../../utils/catalogoModalidades";
import { TAREAS } from "../../utils/catalogoTareas";

// Las etiquetas se ven todas igual (EtiquetaCuidado), así que los catálogos
// solo guardan el código y el nombre: sin emojis ni colores sueltos.
describe("catálogos · sin icono ni color", () => {
  const catalogos = {
    cuidados: CUIDADOS,
    titulaciones: TITULACIONES,
    grupos: GRUPOS,
    modalidades: MODALIDADES,
    extras: EXTRAS,
    tareas: TAREAS,
  };

  test.each(Object.entries(catalogos))("%s no llevan icono ni color", (nombre, lista) => {
    expect(lista.length).toBeGreaterThan(0);
    for (const dato of lista) {
      expect(dato.codigo, nombre).toBeTruthy();
      expect(dato.nombre, dato.codigo).toBeTruthy();
      expect(dato, dato.codigo).not.toHaveProperty("icono");
      expect(dato, dato.codigo).not.toHaveProperty("color");
    }
  });

  test("buscarCuidado devuelve el cuidado por su código", () => {
    expect(buscarCuidado("medicacion").nombre).toBe("Medicación");
  });

  test("buscarCuidado devuelve undefined si el código no existe", () => {
    expect(buscarCuidado("inventado")).toBeUndefined();
  });
});
