import { describe, test, expect, afterEach } from "vitest";
import pinia from "../../pinia/pinia";
import { useAuthStore } from "../../stores/auth";
import router from "../../router/index";

describe("ruta de confirmar el correo", () => {
  afterEach(() => {
    useAuthStore(pinia).logout();
  });

  test("/confirmar-email se puede ver sin sesión y conserva el token", async () => {
    await router.push("/confirmar-email?token=abc");

    expect(router.currentRoute.value.name).toBe("confirmar-email");
    expect(router.currentRoute.value.query.token).toBe("abc");
  });

  test("tiene título para la pestaña y no pide login ni rol", () => {
    const ruta = router.resolve("/confirmar-email");

    expect(ruta.meta.titulo).toBe("Confirmar correo");
    expect(ruta.meta.requiereLogin).toBeUndefined();
    expect(ruta.meta.rol).toBeUndefined();
  });
});
