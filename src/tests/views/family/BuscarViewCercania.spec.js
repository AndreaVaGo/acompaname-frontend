import { describe, test, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createWebHistory } from "vue-router";
import BuscarView from "../../../views/family/BuscarView.vue";
import CuidadorRepository from "../../../repositories/CuidadorRepository";

const router = createRouter({ history: createWebHistory(), routes: [] });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BuscarView · sin ordenar por cercanía en la beta", () => {
  test("la pantalla no enseña el campo para ordenar por cercanía", async () => {
    vi.spyOn(CuidadorRepository.prototype, "getAll").mockResolvedValue([
      { id: 1, usuarioNombre: "Ana", especialidad: "Geriatría", ciudad: "Oviedo" },
    ]);
    const wrapper = mount(BuscarView, { global: { plugins: [router] } });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.find("#cerca-lugar").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Ver quién está más cerca");
    expect(wrapper.text()).toContain("Ana");
  });
});
