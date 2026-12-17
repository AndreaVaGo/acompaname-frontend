import { describe, test, expect } from "vitest";
import router from "../../router/index";

// ACOM-305: en la beta gratuita no hay tarifas, así que la descripción de la página no las nombra
describe("descripción del perfil de la persona cuidadora", () => {
  test("no habla de la tarifa", () => {
    const descripcion = router.resolve("/cuidador/5").meta.descripcion;

    expect(descripcion).not.toMatch(/tarifa/i);
  });

  test("sigue hablando de la experiencia y las valoraciones", () => {
    const descripcion = router.resolve("/cuidador/5").meta.descripcion;

    expect(descripcion).toContain("experiencia");
    expect(descripcion).toContain("valoraciones");
  });
});
