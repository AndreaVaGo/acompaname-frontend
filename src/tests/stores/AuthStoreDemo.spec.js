import { describe, test, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useAuthStore } from "../../stores/auth";

// ACOM-310: el store recuerda si la sesión es de una cuenta de demostración
describe("auth store · demostración", () => {
  beforeEach(() => {
    sessionStorage.clear();
    setActivePinia(createPinia());
  });

  test("empieza sin ser una cuenta de demostración", () => {
    expect(useAuthStore().esDemo).toBe(false);
  });

  test("un login normal no es de demostración", () => {
    const store = useAuthStore();

    store.login(5, "ana@test.com", "token", "FAMILIA");

    expect(store.esDemo).toBe(false);
    expect(sessionStorage.getItem("demo")).toBeNull();
  });

  test("un login de demostración lo recuerda en el store y en sessionStorage", () => {
    const store = useAuthStore();

    store.login(5, "familia@demo.invalid", "token", "FAMILIA", true);

    expect(store.esDemo).toBe(true);
    expect(sessionStorage.getItem("demo")).toBe("true");
  });

  test("se mantiene al recargar la página", () => {
    useAuthStore().login(5, "familia@demo.invalid", "token", "FAMILIA", true);

    setActivePinia(createPinia());

    expect(useAuthStore().esDemo).toBe(true);
  });

  test("logout borra la marca de demostración", () => {
    const store = useAuthStore();
    store.login(5, "familia@demo.invalid", "token", "FAMILIA", true);

    store.logout();

    expect(store.esDemo).toBe(false);
    expect(sessionStorage.getItem("demo")).toBeNull();
  });

  test("un login normal después de uno de demostración quita la marca", () => {
    const store = useAuthStore();
    store.login(5, "familia@demo.invalid", "token", "FAMILIA", true);

    store.login(6, "ana@test.com", "otro-token", "FAMILIA");

    expect(store.esDemo).toBe(false);
    expect(sessionStorage.getItem("demo")).toBeNull();
  });
});
