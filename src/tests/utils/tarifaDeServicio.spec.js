import { describe, test, expect } from "vitest";
import {
  PORCENTAJE_TARIFA_SERVICIO,
  TARIFA_EJEMPLO,
} from "../../utils/tarifaDeServicio";

describe("tarifaDeServicio", () => {
  test("el porcentaje es un número entre 0 y 100", () => {
    expect(typeof PORCENTAJE_TARIFA_SERVICIO).toBe("number");
    expect(PORCENTAJE_TARIFA_SERVICIO).toBeGreaterThanOrEqual(0);
    expect(PORCENTAJE_TARIFA_SERVICIO).toBeLessThanOrEqual(100);
  });

  test("la tarifa de ejemplo es positiva", () => {
    expect(TARIFA_EJEMPLO).toBeGreaterThan(0);
  });
});
