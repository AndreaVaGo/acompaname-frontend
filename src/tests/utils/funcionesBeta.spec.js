import { describe, test, expect } from "vitest";
import { MENORES_ACTIVOS, GRUPOS_DE_MENORES } from "../../utils/funcionesBeta";
import { GRUPOS, gruposActivos } from "../../utils/catalogoGrupos";
import {
  TIPOS_VERIFICACION,
  tiposActivos,
} from "../../utils/catalogoVerificaciones";

describe("interruptores de la beta", () => {
  test("en la beta los menores están desactivados", () => {
    expect(MENORES_ACTIVOS).toBe(false);
  });

  test("los grupos de menores son bebés, niñas y niños y adolescentes", () => {
    expect(GRUPOS_DE_MENORES).toEqual(["BEBES", "NINOS", "ADOLESCENTES"]);
  });

  test("con los menores desactivados solo quedan los grupos de personas adultas", () => {
    const codigos = gruposActivos(false).map((grupo) => grupo.codigo);

    expect(codigos).toEqual(["ADULTOS", "MAYORES", "DISCAPACIDAD_DEPENDENCIA"]);
  });

  test("con los menores activados salen todos los grupos", () => {
    expect(gruposActivos(true)).toEqual(GRUPOS);
  });

  test("por defecto se usa el interruptor de la beta", () => {
    expect(gruposActivos()).toEqual(gruposActivos(false));
  });

  test("el catálogo completo sigue teniendo los grupos de menores", () => {
    expect(GRUPOS).toHaveLength(6);
  });

  test("con los menores desactivados no se piden los antecedentes", () => {
    const codigos = tiposActivos(false).map((tipo) => tipo.codigo);

    expect(codigos).toEqual(["TITULACION"]);
  });

  test("con los menores activados se piden titulación y antecedentes", () => {
    expect(tiposActivos(true)).toEqual(TIPOS_VERIFICACION);
  });

  test("por defecto los antecedentes no se piden", () => {
    expect(tiposActivos()).toEqual(tiposActivos(false));
  });
});
