import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import EnlaceContacto from "../../components/EnlaceContacto.vue";
import { EMAIL_CONTACTO } from "../../utils/contacto";

describe("EnlaceContacto", () => {
  test("con un correo real lo enseña como enlace de correo", () => {
    const wrapper = mount(EnlaceContacto, {
      props: { correo: "contacto@ejemplo.es" },
    });

    const enlace = wrapper.find("a");
    expect(enlace.attributes("href")).toBe("mailto:contacto@ejemplo.es");
    expect(enlace.text()).toBe("contacto@ejemplo.es");
  });

  test("con un marcador sin @ lo enseña como texto y no como enlace", () => {
    const wrapper = mount(EnlaceContacto, {
      props: { correo: "[correo de contacto pendiente]" },
    });

    expect(wrapper.find("a").exists()).toBe(false);
    expect(wrapper.find("[data-testid='contacto-pendiente']").text()).toBe(
      "[correo de contacto pendiente]",
    );
  });

  test("por defecto usa el correo común de contacto.js", () => {
    const wrapper = mount(EnlaceContacto);

    expect(wrapper.text()).toBe(EMAIL_CONTACTO);
  });
});
