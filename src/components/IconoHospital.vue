<script setup>
// Icono de línea del hospital: edificio en azul y cruz en ocre. Es decorativo
</script>

<template>
  <svg
    class="icono-hospital"
    viewBox="0 0 48 48"
    fill="none"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="10" y="9" width="28" height="33" rx="4" stroke="var(--color-accent-dark)" />
    <path d="M20 42v-7h8v7" stroke="var(--color-accent-dark)" />
    <path d="M24 16v10M19 21h10" stroke="var(--color-accent)" />
  </svg>
</template>

<style scoped>
.icono-hospital {
  width: 100%;
  height: 100%;
}
</style>
