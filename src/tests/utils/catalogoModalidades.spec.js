import { describe, test, expect } from "vitest";
import {
  MODALIDADES,
  EXTRAS,
  buscarModalidad,
  buscarExtra,
  codigoModalidad,
} from "../../utils/catalogoModalidades";
import { GRUPOS } from "../../utils/catalogoGrupos";

describe("catalogoModalidades", () => {
  test("las modalidades son hospital, domicilio y las dos, con los nombres de siempre", () => {
    expect(MODALIDADES.map((m) => m.nombre)).toEqual([
      "Hospitalario",
      "A domicilio",
      "Hospital y domicilio",
    ]);
  });

  test("los datos sueltos son disponible ahora y vehículo propio", () => {
    expect(EXTRAS.map((e) => e.nombre)).toEqual(["Disponible ahora", "Vehículo propio"]);
  });

  test("todos tienen código y nombre, y ya no llevan icono ni color", () => {
    for (const dato of [...MODALIDADES, ...EXTRAS, ...GRUPOS]) {
      expect(dato.codigo).toBeTruthy();
      expect(dato.nombre, dato.codigo).toBeTruthy();
      expect(dato, dato.codigo).not.toHaveProperty("icono");
      expect(dato, dato.codigo).not.toHaveProperty("color");
    }
  });

  test("buscarModalidad y buscarExtra devuelven undefined si no existen", () => {
    expect(buscarModalidad("inventada")).toBeUndefined();
    expect(buscarExtra("inventado")).toBeUndefined();
    expect(buscarModalidad("domicilio").nombre).toBe("A domicilio");
    expect(buscarExtra("vehiculo").nombre).toBe("Vehículo propio");
  });

  test("codigoModalidad deja los conocidos y convierte el resto en 'ambos'", () => {
    expect(codigoModalidad("hospitalario")).toBe("hospitalario");
    expect(codigoModalidad("domicilio")).toBe("domicilio");
    expect(codigoModalidad(undefined)).toBe("ambos");
    expect(codigoModalidad(null)).toBe("ambos");
    expect(codigoModalidad("raro")).toBe("ambos");
  });
});
