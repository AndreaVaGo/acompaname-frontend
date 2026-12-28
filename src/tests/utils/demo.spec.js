import { describe, test, expect, afterEach, vi } from "vitest";
import { demoActiva, TIPOS_DEMO } from "../../utils/demo";

// ACOM-310: los botones de la demostración solo se enseñan si VITE_DEMO_ACTIVA es "true"
describe("demo", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("con VITE_DEMO_ACTIVA=true la demostración está activa", () => {
    vi.stubEnv("VITE_DEMO_ACTIVA", "true");

    expect(demoActiva()).toBe(true);
  });

  test("con VITE_DEMO_ACTIVA=false está apagada", () => {
    vi.stubEnv("VITE_DEMO_ACTIVA", "false");

    expect(demoActiva()).toBe(false);
  });

  test("si la variable está vacía está apagada", () => {
    vi.stubEnv("VITE_DEMO_ACTIVA", "");

    expect(demoActiva()).toBe(false);
  });

  test("cualquier otro valor la deja apagada", () => {
    vi.stubEnv("VITE_DEMO_ACTIVA", "si");

    expect(demoActiva()).toBe(false);
  });

  test("los tipos de cuenta son los que espera el servidor", () => {
    expect(TIPOS_DEMO.FAMILIA).toBe("FAMILIA");
    expect(TIPOS_DEMO.CUIDADOR).toBe("CUIDADOR");
  });
});
