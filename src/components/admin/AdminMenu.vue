<script setup>
import { ref, computed } from "vue";

// Menú de secciones del panel. En pantallas anchas es una lista a la izquierda;
// en móvil es un desplegable que enseña la sección actual y se abre al pulsarlo.
const props = defineProps({
  secciones: { type: Array, required: true },
  activa: { type: String, required: true },
});
const emit = defineEmits(["cambiar"]);

const abierto = ref(false);
const textoActiva = computed(
  () => props.secciones.find((seccion) => seccion.id === props.activa)?.texto ?? ""
);

function elegir(id) {
  abierto.value = false;
  emit("cambiar", id);
}
</script>

<template>
  <nav class="admin-menu" aria-label="Secciones del panel" @keydown.esc="abierto = false">
    <button
      type="button"
      class="admin-menu__actual"
      :class="{ 'admin-menu__actual--abierto': abierto }"
      aria-controls="admin-menu-lista"
      :aria-expanded="abierto"
      @click="abierto = !abierto"
    >
      <span>{{ textoActiva }}</span>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <div
      id="admin-menu-lista"
      class="admin-menu__lista"
      :class="{ 'admin-menu__lista--abierta': abierto }"
    >
      <button
        v-for="seccion in secciones"
        :key="seccion.id"
        type="button"
        class="admin-menu__boton"
        :class="{ 'admin-menu__boton--activo': seccion.id === activa }"
        :aria-current="seccion.id === activa ? 'page' : undefined"
        @click="elegir(seccion.id)"
      >
        {{ seccion.texto }}
      </button>
    </div>
  </nav>
</template>

<style scoped>
.admin-menu {
  /* Tarjeta blanca lisa, como en el resto de pantallas */
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 12px;
  font-family: var(--font-base);
}

.admin-menu__lista {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* El botón que enseña la sección actual solo se ve en móvil */
.admin-menu__actual {
  display: none;
}
.admin-menu__boton {
  background: none;
  border: none;
  border-radius: var(--radius-input);
  padding: 12px 14px;
  text-align: left;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: bold;
  color: var(--color-text-muted);
  cursor: pointer;
}

.admin-menu__boton:hover {
  background-color: var(--color-neutral-bg);
  color: var(--color-text);
}

.admin-menu__boton--activo,
.admin-menu__boton--activo:hover {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}

/* En móvil el menú es un desplegable: una línea con la sección actual y, al pulsar, la lista */
@media (max-width: 768px) {
  .admin-menu {
    padding: 6px;
  }

  .admin-menu__actual {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: 46px;
    padding: 0 14px;
    background: none;
    border: none;
    border-radius: 14px;
    font-family: inherit;
    font-size: 1rem;
    font-weight: bold;
    color: var(--color-accent-dark);
    cursor: pointer;

    & svg {
      transition: rotate var(--dur-fast) var(--ease-out);
    }
  }

  .admin-menu__actual--abierto svg {
    rotate: 180deg;
  }

  .admin-menu__lista {
    display: none;
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid var(--color-border);
  }

  .admin-menu__lista--abierta {
    display: flex;
  }

  .admin-menu__boton {
    min-height: 44px;
  }

  .admin-menu__boton--activo,
  .admin-menu__boton--activo:hover {
    background-color: var(--color-info-bg);
    color: var(--color-accent-dark);
  }
}
</style>
