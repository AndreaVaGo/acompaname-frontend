import { describe, test, expect } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import SugerenciasMunicipios from "../../components/SugerenciasMunicipios.vue";
import { MUNICIPIOS } from "../../utils/catalogoMunicipios";

describe("SugerenciasMunicipios", () => {
  test("no ofrece ninguna sugerencia hasta que se escribe algo", async () => {
    const wrapper = mount(SugerenciasMunicipios);
    await flushPromises();

    expect(wrapper.find("datalist").attributes("id")).toBe("lista-municipios");
    expect(wrapper.findAll("option")).toHaveLength(0);
  });

  test("con una sola letra tampoco ofrece sugerencias", async () => {
    const wrapper = mount(SugerenciasMunicipios, { props: { texto: "g" } });
    await flushPromises();

    expect(wrapper.findAll("option")).toHaveLength(0);
  });

  test("ofrece solo los municipios que coinciden con lo escrito", async () => {
    const wrapper = mount(SugerenciasMunicipios, { props: { texto: "gijón" } });
    await flushPromises();

    const valores = wrapper.findAll("option").map((o) => o.attributes("value"));
    expect(valores).toContain("Gijón");
    expect(valores.length).toBeLessThan(MUNICIPIOS.length);
  });

  test("empieza a ofrecer sugerencias cuando se escribe después de abrir la pantalla", async () => {
    const wrapper = mount(SugerenciasMunicipios);
    await flushPromises();
    expect(wrapper.findAll("option")).toHaveLength(0);

    await wrapper.setProps({ texto: "gijón" });
    await flushPromises();

    const valores = wrapper.findAll("option").map((o) => o.attributes("value"));
    expect(valores).toContain("Gijón");
  });

  test("ofrece como máximo 30 sugerencias", async () => {
    const wrapper = mount(SugerenciasMunicipios, { props: { texto: "san" } });
    await flushPromises();

    expect(wrapper.findAll("option").length).toBeLessThanOrEqual(30);
  });

  test("cada sugerencia lleva el municipio y, al lado, su provincia", async () => {
    const wrapper = mount(SugerenciasMunicipios, { props: { texto: "gijón" } });
    await flushPromises();

    const gijon = wrapper
      .findAll("option")
      .find((o) => o.attributes("value") === "Gijón");
    expect(gijon.attributes("label")).toBe("(Asturias)");
  });
});
