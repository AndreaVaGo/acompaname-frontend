import { describe, test, expect, vi, afterEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import ReenviarConfirmacion from "../../components/ReenviarConfirmacion.vue";
import AuthRepository from "../../repositories/AuthRepository";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ReenviarConfirmacion", () => {
  test("al pulsar pide el reenvío con el correo y enseña la respuesta del servidor", async () => {
    const reenviar = vi
      .spyOn(AuthRepository.prototype, "reenviarConfirmacion")
      .mockResolvedValue("Te hemos enviado un enlace nuevo");
    const wrapper = mount(ReenviarConfirmacion, { props: { email: "ana@test.com" } });

    await wrapper.find("button").trigger("click");
    await flushPromises();

    expect(reenviar).toHaveBeenCalledWith("ana@test.com");
    expect(wrapper.find("[role='status']").text()).toBe("Te hemos enviado un enlace nuevo");
  });

  test("sin correo escrito avisa y no llama al servidor", async () => {
    const reenviar = vi.spyOn(AuthRepository.prototype, "reenviarConfirmacion").mockResolvedValue("ok");
    const wrapper = mount(ReenviarConfirmacion, { props: { email: "" } });

    await wrapper.find("button").trigger("click");
    await flushPromises();

    expect(reenviar).not.toHaveBeenCalled();
    expect(wrapper.find("[role='alert']").text()).toContain("Escribe tu correo");
  });

  test("si el servidor falla enseña un aviso de error", async () => {
    vi.spyOn(AuthRepository.prototype, "reenviarConfirmacion").mockRejectedValue(new Error("red"));
    const wrapper = mount(ReenviarConfirmacion, { props: { email: "ana@test.com" } });

    await wrapper.find("button").trigger("click");
    await flushPromises();

    expect(wrapper.find("[role='alert']").exists()).toBe(true);
  });
});
