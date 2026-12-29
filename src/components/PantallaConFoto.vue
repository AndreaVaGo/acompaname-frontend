<script setup>
// Pantalla de acceso (login y registro), como en el prototipo. En escritorio hay un panel de color
// a un lado (con el logo, un título y una frase) y el formulario al otro; en el móvil solo se ve el formulario.
// El panel es decorativo: se esconde a los lectores de pantalla.
import { computed } from "vue";
import { RouterLink } from "vue-router";
import LogoX from "@/components/LogoX.vue";
// "modo" cambia el panel según la pantalla: en "login" va a la izquierda, en azul, y en "registro" va
// a la derecha, en ocre. Sin "modo" (valor vacío) se queda en azul, sin pestañas ni logo.
const props = defineProps({
  modo: { type: String, default: "" },
});
const TEXTOS = {
  login: {
    lema: "Qué alegría verte de nuevo",
    texto: "Entra para ver tus solicitudes y hablar con las personas cuidadoras.",
  },
  registro: {
    lema: "Empecemos juntos",
    texto: "Crea tu cuenta gratis. Tarda un minuto y no pedimos más datos de los necesarios.",
  },
};
const textos = computed(() => TEXTOS[props.modo] || null);
</script>

<template>
  <div
    class="pantalla-foto"
    :class="{ 'pantalla-foto--registro': modo === 'registro', 'pantalla-foto--login': modo === 'login' }"
  >
    <aside class="pantalla-foto__panel" aria-hidden="true" data-testid="panel-foto">
      <div v-if="textos" class="pantalla-foto__mensaje">
        <span class="pantalla-foto__logo"><LogoX /></span>
        <p class="pantalla-foto__lema">{{ textos.lema }}</p>
        <p class="pantalla-foto__texto">{{ textos.texto }}</p>
      </div>
      <p v-else class="pantalla-foto__lema">Cuidar también es acompañar</p>
    </aside>
    <div class="pantalla-foto__contenido">
      <nav v-if="textos" class="pantalla-foto__pestanas" aria-label="Acceso">
        <RouterLink to="/login">Iniciar sesión</RouterLink>
        <RouterLink to="/registro">Crear cuenta</RouterLink>
      </nav>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pantalla-foto {
  background-color: var(--color-bg);
}
/* En el móvil solo se ve el contenido */
.pantalla-foto__panel {
  display: none;
}
.pantalla-foto__contenido {
  min-width: 0;
}
/* Pestañas para pasar de iniciar sesión a crear cuenta (se ven también en el móvil) */
.pantalla-foto__pestanas {
  display: flex;
  gap: 6px;
  max-width: 480px;
  margin: 24px auto 0;
  padding: 6px;
  background: var(--color-secondary-bg);
  border-radius: 16px;
  box-sizing: border-box;
  width: calc(100% - 40px);
}
/* El formulario del registro es un poco más ancho, y las pestañas lo siguen */
.pantalla-foto--registro .pantalla-foto__pestanas {
  max-width: 520px;
}
.pantalla-foto__pestanas a {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-radius: 12px;
  color: var(--color-text);
  font-weight: bold;
  text-decoration: none;
}
.pantalla-foto__pestanas a.router-link-exact-active {
  background: var(--color-white);
  box-shadow: 0 1px 3px rgba(18, 49, 63, 0.18);
}
@media (min-width: 960px) {
  .pantalla-foto {
    display: grid;
    grid-template-columns: 46fr 54fr;
  }
  /* En el registro el panel pasa a la derecha */
  .pantalla-foto--registro {
    grid-template-columns: 54fr 46fr;
  }
  .pantalla-foto--registro .pantalla-foto__panel {
    order: 2;
    background-color: var(--color-accent);
    color: var(--color-text);
    animation: panel-desde-la-izquierda 0.55s cubic-bezier(0.22, 0.8, 0.3, 1) both;
  }
  .pantalla-foto--login .pantalla-foto__panel {
    animation: panel-desde-la-derecha 0.55s cubic-bezier(0.22, 0.8, 0.3, 1) both;
  }
  .pantalla-foto__panel {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
    background-color: var(--color-accent-dark);
    color: var(--color-white);
    text-align: center;
  }
  .pantalla-foto__mensaje {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .pantalla-foto__logo {
    --logo-hueco: var(--color-white);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 140px;
    height: 140px;
    border-radius: 50%;
    background: var(--color-white);
    margin-bottom: 14px;
  }
  .pantalla-foto__logo svg {
    width: 84px;
    height: 84px;
  }
  .pantalla-foto__lema {
    margin: 0;
    font-family: var(--font-display);
    font-size: 2.5rem;
    font-weight: 500;
    line-height: 1.15;
  }
  .pantalla-foto__texto {
    margin: 0;
    font-size: 1.2rem;
    line-height: 1.5;
    max-width: 380px;
  }
}
/* El panel entra deslizándose desde el lado donde estaba en la otra pantalla (solo transform y opacity) */
@keyframes panel-desde-la-izquierda {
  from {
    transform: translateX(-70%);
    opacity: 0.4;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
@keyframes panel-desde-la-derecha {
  from {
    transform: translateX(70%);
    opacity: 0.4;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
/* Con "reducir movimiento" activado en el sistema, el panel no se desliza */
@media (prefers-reduced-motion: reduce) {
  .pantalla-foto--registro .pantalla-foto__panel,
  .pantalla-foto--login .pantalla-foto__panel {
    animation: none;
  }
}
</style>
