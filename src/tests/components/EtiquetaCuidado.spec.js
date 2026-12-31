import { describe, test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import EtiquetaCuidado from "../../components/EtiquetaCuidado.vue";

// Todas las etiquetas tienen el mismo estilo de la marca: sin iconos ni colores propios
describe("EtiquetaCuidado", () => {
  test("un servicio enseña solo su nombre, sin icono", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { codigo: "medicacion" } });

    expect(wrapper.text()).toBe("Medicación");
    expect(wrapper.attributes("data-icono")).toBeUndefined();
  });

  test("dos servicios distintos tienen exactamente el mismo aspecto, sin colores en línea", () => {
    const medicacion = mount(EtiquetaCuidado, { props: { codigo: "medicacion" } });
    const higiene = mount(EtiquetaCuidado, { props: { codigo: "higiene" } });

    expect(medicacion.classes()).toEqual(["etiqueta"]);
    expect(higiene.classes()).toEqual(["etiqueta"]);
    expect(medicacion.attributes("style")).toBeUndefined();
    expect(higiene.attributes("style")).toBeUndefined();
  });

  test("una titulación se destaca con su propia clase y sin icono", () => {
    const wrapper = mount(EtiquetaCuidado, {
      props: { codigo: "ENFERMERIA", tipo: "titulacion" },
    });

    expect(wrapper.classes()).toContain("etiqueta--titulacion");
    expect(wrapper.attributes("data-icono")).toBeUndefined();
    expect(wrapper.attributes("style")).toBeUndefined();
  });

  test("una titulación enseña el nombre completo, o el corto si se pide", () => {
    const completo = mount(EtiquetaCuidado, {
      props: { codigo: "AUXILIAR_ENFERMERIA", tipo: "titulacion" },
    });
    const corto = mount(EtiquetaCuidado, {
      props: { codigo: "AUXILIAR_ENFERMERIA", tipo: "titulacion", corto: true },
    });

    expect(completo.text()).toBe("Auxiliar de enfermería (TCAE)");
    expect(corto.text()).toBe("TCAE");
  });

  test("un código que no está en el catálogo se ve tal cual", () => {
    const wrapper = mount(EtiquetaCuidado, { props: { codigo: "inventado" } });

    expect(wrapper.text()).toBe("inventado");
    expect(wrapper.classes()).toEqual(["etiqueta"]);
  });

  test("conserva las clases que le pone la pantalla donde se usa", () => {
    const wrapper = mount(EtiquetaCuidado, {
      props: { codigo: "higiene" },
      attrs: { class: "buscar__tag buscar__tag--servicio" },
    });

    expect(wrapper.classes()).toContain("buscar__tag--servicio");
    expect(wrapper.classes()).toContain("etiqueta");
  });
});
