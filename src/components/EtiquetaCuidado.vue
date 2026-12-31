<script setup>
import { computed } from "vue";
import { buscarCuidado } from "@/utils/catalogoCuidados";
import { buscarNecesidad } from "@/utils/catalogoTareas";
import { buscarTitulacion } from "@/utils/catalogoTitulaciones";
import { buscarGrupo } from "@/utils/catalogoGrupos";
import { buscarModalidad, buscarExtra } from "@/utils/catalogoModalidades";

// Etiqueta con el estilo de la marca: la misma en todas las pantallas y en todos los perfiles.
// Todas son iguales (fondo azul suave y letra azul oscura), sin iconos ni colores distintos.
// Según "tipo" busca el código en un catálogo u otro:
//  - "cuidado": servicio en el que una persona cuidadora tiene experiencia (medicación, higiene...)
//  - "necesidad": ayuda pedida en una solicitud (tareas nuevas; también entiende las antiguas)
//  - "titulacion": enfermería, TCAE... (se destaca: fondo azul oscuro y letra blanca)
//  - "grupo": a quién cuida (bebés, personas mayores...)
//  - "modalidad": dónde cuida (hospital, domicilio)
//  - "extra": disponible ahora, vehículo propio
const props = defineProps({
  codigo: { type: String, required: true },
  tipo: { type: String, default: "cuidado" },
  // Solo para titulaciones: el nombre corto (el de las tarjetas) en vez del completo
  corto: { type: Boolean, default: false },
});

const BUSCADORES = {
  cuidado: buscarCuidado,
  necesidad: buscarNecesidad,
  titulacion: buscarTitulacion,
  grupo: buscarGrupo,
  modalidad: buscarModalidad,
  extra: buscarExtra,
};

const esTitulacion = computed(() => props.tipo === "titulacion");

// Los datos del catálogo (o undefined si el código no existe)
const datos = computed(() => {
  const buscar = BUSCADORES[props.tipo] || buscarCuidado;
  return buscar(props.codigo);
});

const nombre = computed(() => {
  if (!datos.value) {
    return props.codigo;
  }
  if (esTitulacion.value && props.corto) {
    return datos.value.corto;
  }
  return datos.value.nombre;
});

</script>

<template>
  <span class="etiqueta" :class="{ 'etiqueta--titulacion': esTitulacion }">{{
    nombre
  }}</span>
</template>

<style scoped>
.etiqueta {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  background-color: var(--color-info-bg);
  color: var(--color-accent-dark);
  font-family: var(--font-base);
  font-size: 0.85rem;
}

/* Las titulaciones destacan: fondo azul oscuro, letra blanca y en negrita */
.etiqueta--titulacion {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-weight: bold;
  padding: 5px 14px;
}
</style>
