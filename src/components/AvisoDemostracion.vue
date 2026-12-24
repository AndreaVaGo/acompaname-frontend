<script setup>
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

// ACOM-310: mientras se está dentro de una cuenta de demostración, una franja siempre visible lo dice
// y deja salir con un clic. Solo aparece con las sesiones que se abren con los botones del login.
const authStore = useAuthStore();
const router = useRouter();

function salir() {
  authStore.logout();
  // Igual que al cerrar sesión desde el menú: se vuelve a la portada
  router.push("/");
}
</script>

<template>
  <aside
    v-if="authStore.estaAutenticado && authStore.esDemo"
    class="aviso-demo"
    aria-label="Cuenta de demostración"
    data-testid="aviso-demo"
  >
    <p class="aviso-demo__texto">
      <strong>Cuenta de demostración.</strong>
      Es compartida, se reinicia cada noche y algunas acciones están limitadas.
    </p>
    <button
      type="button"
      class="aviso-demo__salir"
      data-testid="aviso-demo-salir"
      @click="salir"
    >
      Salir de la demostración
    </button>
  </aside>
</template>

<style scoped>
/* Pegada al borde inferior de la ventana mientras se navega; al llegar al final de la página
   queda debajo del pie, así que nunca tapa su contenido */
.aviso-demo {
  position: sticky;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 16px;
  padding: 10px 16px;
  background-color: var(--color-accent-bg);
  border-top: 2px solid var(--color-accent);
  color: var(--color-text);
  font-family: var(--font-base);
  font-size: 0.9rem;
}

.aviso-demo__texto {
  margin: 0;
  text-align: center;
}

.aviso-demo__salir {
  min-height: 44px;
  padding: 8px 18px;
  border: 2px solid var(--color-accent-dark);
  border-radius: var(--radius-pill);
  background-color: var(--color-white);
  color: var(--color-accent-dark);
  font: inherit;
  font-weight: bold;
  cursor: pointer;
}

@media (hover: hover) {
  .aviso-demo__salir:hover {
    background-color: var(--color-accent-dark);
    color: var(--color-white);
  }
}

.aviso-demo__salir:focus-visible {
  outline: 3px solid var(--color-text);
  outline-offset: 2px;
}
</style>
