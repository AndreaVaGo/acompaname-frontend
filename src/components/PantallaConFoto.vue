<script setup>
// Pantalla con panel de foto (login y registro). En escritorio la foto va a un lado y el contenido
// (la tarjeta del formulario) al otro; en el móvil no se enseña la foto para no estorbar al formulario.
// La foto es decorativa: no lleva texto alternativo y se esconde a los lectores de pantalla.
// Foto de Roman Kraft en Unsplash (Licencia Unsplash: uso gratuito, sin atribución obligatoria):
// https://unsplash.com/es/fotos/mujer-y-hombre-tomados-de-la-mano-0EVKn3-5JSU
// ACOM-242: la foto cobra vida con una animación suave (ver el final del archivo).
import { computed } from "vue";
import { RouterLink } from "vue-router";
import fotoManos from "@/assets/hero-manos.jpg";
import LogoX from "@/components/LogoX.vue";

// "modo" cambia el panel según la pantalla: en "login" va a la izquierda, en azul, y en "registro" va
// a la derecha, en ocre. Sin "modo" (valor vacío) se queda como siempre, sin pestañas ni logo.
const props = defineProps({
  modo: { type: String, default: "" },
});

const TEXTOS = {
  login: {
    lema: "Qué alegría verte de nuevo",
    texto: "Entra para ver tus solicitudes y hablar con las personas cuidadoras.",
    puntos: [
      "Tus solicitudes en un solo sitio",
      "Mensajes directos con las personas cuidadoras",
      "Gratis durante la beta",
    ],
  },
  registro: {
    lema: "Empecemos juntos",
    texto: "Crea tu cuenta gratis. Tarda un minuto y no pedimos más datos de los necesarios.",
    puntos: [
      "Gratis durante la beta",
      "Sin dar el nombre de la persona cuidada",
      "Tú decides con quién hablar",
    ],
  },
};

const textos = computed(() => TEXTOS[props.modo] || null);
</script>

<template>
  <div
    class="pantalla-foto pantalla"
    :class="{ 'pantalla-foto--registro': modo === 'registro', 'pantalla-foto--login': modo === 'login' }"
  >
    <aside class="pantalla-foto__panel" aria-hidden="true" data-testid="panel-foto">
      <div class="pantalla-foto__marco">
        <img
          class="pantalla-foto__imagen"
          :src="fotoManos"
          alt=""
          width="1000"
          height="667"
          loading="lazy"
          decoding="async"
        />
        <div class="pantalla-foto__velo"></div>
        <div v-if="textos" class="pantalla-foto__mensaje">
          <span class="pantalla-foto__logo"><LogoX /></span>
          <p class="pantalla-foto__lema">{{ textos.lema }}</p>
          <p class="pantalla-foto__texto">{{ textos.texto }}</p>
          <ul class="pantalla-foto__puntos">
            <li v-for="punto in textos.puntos" :key="punto">{{ punto }}</li>
          </ul>
        </div>
        <p v-else class="pantalla-foto__lema">Cuidar también es acompañar</p>
      </div>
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
  background: var(--color-neutral-bg);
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
    grid-template-columns: minmax(320px, 5fr) 7fr;
    /* "clip" y no "hidden", para que la foto siga pegada arriba al bajar (sticky) */
    overflow-x: clip;
  }

  /* En el registro el panel pasa a la derecha */
  .pantalla-foto--registro {
    grid-template-columns: 7fr minmax(320px, 5fr);
  }

  .pantalla-foto--registro .pantalla-foto__panel {
    order: 2;
    animation: panel-desde-la-izquierda 0.6s cubic-bezier(0.22, 0.8, 0.3, 1) both;
  }

  .pantalla-foto--login .pantalla-foto__panel {
    animation: panel-desde-la-derecha 0.6s cubic-bezier(0.22, 0.8, 0.3, 1) both;
  }

  .pantalla-foto__panel {
    display: block;
  }

  /* La foto se queda a la vista aunque el formulario sea largo y haya que bajar */
  .pantalla-foto__marco {
    position: sticky;
    top: 0;
    height: 100%;
    max-height: 100vh;
    min-height: 420px;
    overflow: hidden;
  }

  .pantalla-foto__imagen {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* Primero entra (fundido y acercamiento) y después "respira" muy despacio, como si las manos se apretaran */
    transform-origin: 50% 60%;
    animation:
      foto-llega 2.4s cubic-bezier(0.2, 0.7, 0.2, 1) both,
      foto-respira 9s ease-in-out 2.4s infinite alternate;
  }

  /* Velo de color encima de la foto para que el texto blanco se lea bien */
  .pantalla-foto__velo {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      160deg,
      color-mix(in srgb, var(--color-accent-dark) 78%, transparent),
      color-mix(in srgb, var(--color-secondary) 62%, transparent)
    );
  }

  /* Con modo, el velo es fuerte arriba (donde va el texto) y más suave abajo, para que se vean las manos */
  .pantalla-foto--login .pantalla-foto__velo {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-accent-dark) 94%, transparent) 0%,
      color-mix(in srgb, var(--color-accent-dark) 88%, transparent) 62%,
      color-mix(in srgb, var(--color-secondary) 40%, transparent) 100%
    );
  }

  .pantalla-foto--registro .pantalla-foto__velo {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-accent) 96%, transparent) 0%,
      color-mix(in srgb, var(--color-accent) 90%, transparent) 62%,
      color-mix(in srgb, var(--color-accent) 30%, transparent) 100%
    );
  }

  .pantalla-foto--registro .pantalla-foto__lema,
  .pantalla-foto--registro .pantalla-foto__texto,
  .pantalla-foto--registro .pantalla-foto__puntos {
    color: var(--color-text);
  }

  /* Bloque de mensaje: logo, título, frase y tres puntos, uno debajo de otro */
  .pantalla-foto__mensaje {
    position: absolute;
    inset: 0;
    /* Más espacio abajo que arriba: el texto queda centrado pero deja ver las manos de la foto */
    padding: 48px 40px 150px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    text-align: center;
  }

  .pantalla-foto__logo {
    --logo-hueco: var(--color-white);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 92px;
    height: 92px;
    border-radius: 50%;
    background: var(--color-white);
    box-shadow: 0 6px 18px rgba(18, 49, 63, 0.22);
  }

  .pantalla-foto__logo svg {
    width: 58px;
    height: 58px;
  }

  .pantalla-foto__mensaje .pantalla-foto__lema {
    position: static;
    font-size: 2.5rem;
    line-height: 1.1;
    animation: none;
  }

  .pantalla-foto__texto {
    margin: 0;
    color: var(--color-white);
    font-size: 1.2rem;
    line-height: 1.5;
    max-width: 32ch;
  }

  .pantalla-foto__puntos {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    align-self: center;
    text-align: left;
    gap: 12px;
    color: var(--color-white);
    font-weight: bold;
    font-size: 1.05rem;
  }

  .pantalla-foto__puntos li {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  /* La marca de verificación es un texto dentro de un círculo, sin imágenes */
  .pantalla-foto__puntos li::before {
    content: "✓";
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--color-white);
    color: var(--color-accent-dark);
    font-size: 0.95rem;
  }

  .pantalla-foto__lema {
    position: absolute;
    left: 32px;
    right: 32px;
    /* Arriba, para que se vea siempre aunque el formulario sea largo y la foto llegue más abajo de la pantalla */
    top: 40px;
    margin: 0;
    color: var(--color-white);
    font-family: var(--font-display);
    font-size: 1.9rem;
    font-weight: bold;
    line-height: 1.2;
    animation: lema-sube 0.9s ease-out 0.7s both;
  }
}

/* Solo se anima transform y opacity */
@keyframes foto-llega {
  from {
    transform: scale(1.14) translateY(14px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

@keyframes foto-respira {
  from {
    transform: scale(1) translateY(0);
  }
  to {
    transform: scale(1.05) translateY(-6px);
  }
}

/* El panel entra deslizándose desde el lado donde estaba en la otra pantalla */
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

@keyframes lema-sube {
  from {
    transform: translateY(14px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Con "reducir movimiento" activado en el sistema, la foto se queda quieta */
@media (prefers-reduced-motion: reduce) {
  .pantalla-foto__imagen,
  .pantalla-foto__lema,
  .pantalla-foto--registro .pantalla-foto__panel,
  .pantalla-foto--login .pantalla-foto__panel {
    animation: none;
  }
}
</style>
