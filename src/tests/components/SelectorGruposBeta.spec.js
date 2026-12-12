import { describe, test, expect, vi } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import SelectorGrupos from "../../components/SelectorGrupos.vue";
import VerificacionPerfil from "../../components/VerificacionPerfil.vue";
import VerificacionRepository from "../../repositories/VerificacionRepository";

// Sin mock: se prueba lo que ve la gente en la beta, con los menores desactivados
describe("beta sin menores", () => {
  test("el selector de grupos no enseña bebés, niños ni adolescentes", () => {
    const wrapper = mount(SelectorGrupos, { props: { legend: "Grupo de edad" } });

    expect(wrapper.findAll("input")).toHaveLength(3);
    expect(wrapper.find('input[value="BEBES"]').exists()).toBe(false);
    expect(wrapper.find('input[value="NINOS"]').exists()).toBe(false);
    expect(wrapper.find('input[value="ADOLESCENTES"]').exists()).toBe(false);
    expect(wrapper.find('input[value="MAYORES"]').exists()).toBe(true);
  });

  test("el perfil solo pide la titulación, no los antecedentes", async () => {
    vi.spyOn(VerificacionRepository.prototype, "getMias").mockResolvedValue([]);
    const wrapper = mount(VerificacionPerfil);
    await flushPromises();

    expect(wrapper.find('[data-testid="estado-TITULACION"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="estado-ANTECEDENTES"]').exists()).toBe(false);
    vi.restoreAllMocks();
  });
});
