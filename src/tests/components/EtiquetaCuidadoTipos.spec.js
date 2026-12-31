import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import EtiquetaCuidado from "../../components/EtiquetaCuidado.vue";

describe("EtiquetaCuidado · el resto de tipos", () => {
  test("un grupo de edad enseña su nombre, sin icono", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { tipo: "grupo", codigo: "BEBES" } });

    expect(wrapper.text()).toBe("Bebés");
    expect(wrapper.attributes("data-icono")).toBeUndefined();
  });

  test("la modalidad de domicilio enseña su nombre, sin icono", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { tipo: "modalidad", codigo: "domicilio" } });

    expect(wrapper.text()).toBe("A domicilio");
    expect(wrapper.attributes("data-icono")).toBeUndefined();
  });

  test("hospital y domicilio enseña su nombre completo", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { tipo: "modalidad", codigo: "ambos" } });

    expect(wrapper.text()).toBe("Hospital y domicilio");
  });

  test("vehículo propio y disponible ahora enseñan solo su nombre", () => {
    const vehiculo = mount(EtiquetaCuidado, { props: { tipo: "extra", codigo: "vehiculo" } });
    const disponible = mount(EtiquetaCuidado, { props: { tipo: "extra", codigo: "disponible" } });

    expect(vehiculo.text()).toBe("Vehículo propio");
    expect(disponible.text()).toBe("Disponible ahora");
  });

  test("un tipo desconocido busca entre los cuidados", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { tipo: "otro", codigo: "medicacion" } });

    expect(wrapper.text()).toBe("Medicación");
  });

  test("los traslados enseñan su nombre", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { codigo: "traslados" } });

    expect(wrapper.text()).toBe("Traslados y citas médicas");
  });
});
