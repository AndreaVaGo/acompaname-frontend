<script setup>
import { ref, computed, watch } from "vue";

// Lista de sugerencias de municipios de España para un campo de ciudad.
// Se usa así: el campo lleva list="lista-municipios" y en algún sitio de la pantalla
// se pone <SugerenciasMunicipios :texto="ciudad" />
// Solo se muestran las que coinciden con lo escrito (como máximo 30), para no llenar la pantalla de opciones
const props = defineProps({
  texto: { type: String, default: "" },
});

const municipios = ref([]);

const coincidencias = computed(() => {
  const buscado = props.texto.trim().toLowerCase();
  if (buscado.length < 2) return [];
  return municipios.value
    .filter((municipio) => municipio[0].toLowerCase().includes(buscado))
    .slice(0, 30);
});

// La lista es grande (más de 200 KB): solo se descarga cuando alguien empieza a escribir una ciudad
let cargando = false;

watch(
  () => props.texto,
  async (texto) => {
    if (texto.trim().length < 2 || cargando) return;
    cargando = true;
    const catalogo = await import("@/utils/catalogoMunicipios");
    municipios.value = catalogo.MUNICIPIOS;
  },
  { immediate: true },
);
</script>

<template>
  <datalist id="lista-municipios">
    <option
      v-for="municipio in coincidencias"
      :key="municipio[0] + municipio[1]"
      :value="municipio[0]"
      :label="'(' + municipio[1] + ')'"
    ></option>
  </datalist>
</template>
