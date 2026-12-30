<script setup>
import { computed } from "vue";

// Cabecera de columna que ordena la tabla al pulsar su nombre:
// la primera vez de menor a mayor (de la A a la Z) y las siguientes alternando al revés.
// Una sola flecha enseña cómo está ordenada la columna (▲ o ▼); si no lo está, sale ⇅ apagada.
// - etiqueta: el texto de la columna
// - clave: cómo se llama esta columna en el orden (por ejemplo "fecha")
// - orden: { clave, direccion } con el orden actual de la tabla
// Al pulsar avisa con "ordenar" y el nuevo orden { clave, direccion }.
const props = defineProps({
  etiqueta: { type: String, required: true },
  clave: { type: String, required: true },
  orden: { type: Object, required: true },
});

const emit = defineEmits(["ordenar"]);

const activa = computed(() => props.orden.clave === props.clave);

// Para los lectores de pantalla: ascending, descending o none
const ariaSort = computed(() => {
  if (!activa.value) {
    return "none";
  }
  return props.orden.direccion === "asc" ? "ascending" : "descending";
});

// La flecha que se ve: la de la dirección actual, o ⇅ si la tabla no está ordenada por esta columna
const flecha = computed(() => {
  if (!activa.value) {
    return "⇅";
  }
  return props.orden.direccion === "asc" ? "▲" : "▼";
});

// Si ya está de menor a mayor, el siguiente clic la pone al revés; en cualquier otro caso, de menor a mayor
function ordenar() {
  const direccion = activa.value && props.orden.direccion === "asc" ? "desc" : "asc";
  emit("ordenar", { clave: props.clave, direccion: direccion });
}
</script>

<template>
  <th class="admin-cabecera-orden" :aria-sort="ariaSort">
    <button type="button" class="admin-cabecera-orden__boton" @click="ordenar">
      <span class="admin-cabecera-orden__texto">{{ etiqueta }}</span>
      <span
        class="admin-cabecera-orden__flecha"
        :class="{ 'admin-cabecera-orden__flecha--activa': activa }"
        aria-hidden="true"
        >{{ flecha }}</span
      >
    </button>
  </th>
</template>

<style scoped>
/* El nombre de la columna es el botón: sin aspecto de botón, con la letra de la cabecera */
.admin-cabecera-orden__boton {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.admin-cabecera-orden__boton:focus-visible {
  outline: 2px solid var(--color-accent-dark);
  outline-offset: 3px;
  border-radius: 4px;
}

/* Apagada (tono suave) y, si la tabla está ordenada por esta columna, del color de la sección */
.admin-cabecera-orden__flecha {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  line-height: 1;
  opacity: 0.6;
}

.admin-cabecera-orden__flecha--activa {
  color: var(--admin-color, var(--color-accent-dark));
  opacity: 1;
}

@media (hover: hover) {
  .admin-cabecera-orden__boton:hover .admin-cabecera-orden__flecha {
    opacity: 1;
  }
}
</style>
