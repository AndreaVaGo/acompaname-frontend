<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import pinia from "../../pinia/pinia";
import { useAuthStore } from "../../stores/auth";
import { PAGOS_ACTIVOS } from "../../utils/funcionesBeta";
import LogoX from "../../components/LogoX.vue";
import AparecerAlVer from "../../components/animation/AparecerAlVer.vue";
import AnimacionComoFunciona from "../../components/animation/AnimacionComoFunciona.vue";
const authStore = useAuthStore(pinia);

// El título entra palabra a palabra. Cada palabra lleva su número para saber cuándo le toca
const palabrasTitulo = ["Compañía", "de", "confianza,"];
const palabrasResalte = ["cuando", "más", "se", "necesita"];

// La escena de la portada se inclina un poco hacia donde está el ratón (efecto 3D suave).
// Con el móvil o con "reducir movimiento" se queda quieta
const escena = ref(null);
const INCLINACION_MAXIMA = 8;

function sinMovimiento(evento) {
  const reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reducido || evento.pointerType === "touch";
}

function moverEscena(evento) {
  if (!escena.value || sinMovimiento(evento)) {
    return;
  }
  const caja = escena.value.getBoundingClientRect();
  const x = (evento.clientX - caja.left) / caja.width - 0.5;
  const y = (evento.clientY - caja.top) / caja.height - 0.5;
  escena.value.style.setProperty("--giro-y", (x * 2 * INCLINACION_MAXIMA).toFixed(2) + "deg");
  escena.value.style.setProperty("--giro-x", (-y * 2 * INCLINACION_MAXIMA).toFixed(2) + "deg");
}

function soltarEscena() {
  if (!escena.value) {
    return;
  }
  escena.value.style.setProperty("--giro-y", "0deg");
  escena.value.style.setProperty("--giro-x", "0deg");
}

// Los tres pasos de "Así de sencillo", con los mismos textos que el prototipo
const pasos = [
  {
    n: "1",
    titulo: "Cuéntanos qué necesitas",
    texto: "Hospital o casa, qué día y a qué hora. Un minuto y sin dar el nombre de la persona cuidada.",
  },
  {
    n: "2",
    titulo: "Elige a la persona",
    texto: "Perfiles con experiencia y valoraciones con estrellas, de personas cerca de ti.",
  },
  {
    n: "3",
    titulo: "Acepta y acompaña",
    texto: "La persona cuidadora acepta y os coordináis desde la app.",
  },
];
</script>

<template>
  <div class="landing">
    <section class="landing__hero">
      <div class="landing__hero-content">
        <p class="landing__badge">Beta gratuita · Asturias</p>
        <h1>
          <template v-for="(palabra, i) in palabrasTitulo" :key="'t' + i"
            ><span class="landing__palabra" :style="{ '--i': i }">{{ palabra }}</span
            >{{ " " }}</template
          >
          <span class="landing__resalte">
            <template v-for="(palabra, i) in palabrasResalte" :key="'r' + i"
              ><span
                class="landing__palabra"
                :style="{ '--i': palabrasTitulo.length + i }"
                >{{ palabra }}</span
              >{{ " " }}</template
            >
          </span>
        </h1>
        <p class="landing__hero-text">
          Personas cuidadoras para acompañar en el hospital o en casa a personas
          adultas. Sin llamadas interminables ni papeleo.
        </p>
        <!-- Sin botones sueltos aquí: los accesos (registrarse, iniciar sesión, buscar, solicitudes) están en la barra de arriba -->
        <p class="landing__pregunta" id="landing-pregunta">¿Dónde necesitas el acompañamiento?</p>
        <nav class="landing__opciones" aria-labelledby="landing-pregunta">
          <RouterLink to="/buscar?tipo=hospitalario" class="landing__opcion landing__opcion--azul">
            <span class="landing__opcion-titulo">En el hospital</span>
            <span class="landing__opcion-texto">Alguien en la planta mientras la familia descansa →</span>
          </RouterLink>
          <RouterLink to="/buscar?tipo=domicilio" class="landing__opcion landing__opcion--ocre">
            <span class="landing__opcion-titulo">En casa</span>
            <span class="landing__opcion-texto">Compañía, paseos y ayuda cerca, por horas o días →</span>
          </RouterLink>
        </nav>
      </div>
      <!-- Escena decorativa: el logotipo grande y tres etiquetas que flotan -->
      <div
        class="landing__hero-image"
        aria-hidden="true"
        @pointermove="moverEscena"
        @pointerleave="soltarEscena"
      >
        <div ref="escena" class="landing__escena">
          <div class="landing__escena-fondo"></div>
          <div class="landing__escena-ocre"></div>
          <div class="landing__escena-logo"><LogoX /></div>
          <div class="landing__flota landing__flota--1">★ Valoraciones con estrellas</div>
          <div class="landing__flota landing__flota--2">Disponible hoy</div>
          <div class="landing__flota landing__flota--3">✓ Perfil verificado</div>
        </div>
      </div>
    </section>

    <!-- El nombre explicado, en una franja azul como en el prototipo -->
    <section class="landing__juntos" aria-label="Qué significa Xuntinos">
      <p class="landing__juntos-texto">
        <strong>Xuntinos</strong> significa «juntitos» en asturiano. Porque cuidar no se hace solo.
      </p>
    </section>

    <!-- Demostración corta de cómo se pide un acompañamiento -->
    <section class="landing__accion" aria-labelledby="accion-titulo">
      <AparecerAlVer>
        <h2 id="accion-titulo">Míralo en acción</h2>
        <p class="landing__accion-texto">
          Buscar, elegir y pedir un acompañamiento en menos de un minuto.
        </p>
        <div class="landing__accion-escena">
          <AnimacionComoFunciona />
        </div>
      </AparecerAlVer>
    </section>

    <section id="como" class="landing__steps" aria-labelledby="como-titulo">
      <!-- Al bajar, el bloque aparece con un fundido suave -->
      <AparecerAlVer>
        <h2 id="como-titulo">Así de sencillo</h2>
        <ol class="landing__steps-grid">
          <li v-for="paso in pasos" :key="paso.n" class="landing__step-card">
            <span class="landing__step-numero" aria-hidden="true">{{ paso.n }}</span>
            <h3>{{ paso.titulo }}</h3>
            <p>{{ paso.texto }}</p>
          </li>
        </ol>
      </AparecerAlVer>
    </section>

    <!-- Tú eliges con calma: tres razones para confiar, como en el prototipo -->
    <section class="landing__calma" aria-labelledby="calma-titulo">
      <AparecerAlVer>
        <h2 id="calma-titulo">Tú eliges con calma</h2>
        <ul class="landing__calma-lista">
          <li class="landing__calma-item">
            <span class="landing__calma-icono" aria-hidden="true">✓</span>
            <div>
              <h3>Perfiles verificados</h3>
              <p>Las personas cuidadoras muestran una insignia cuando hemos revisado sus datos.</p>
            </div>
          </li>
          <li class="landing__calma-item">
            <span class="landing__calma-icono" aria-hidden="true">★</span>
            <div>
              <h3>Valoraciones con estrellas</h3>
              <p>Solo estrellas, sin comentarios: sencillo de leer y justo para todas.</p>
            </div>
          </li>
          <li class="landing__calma-item">
            <span class="landing__calma-icono" aria-hidden="true">♥</span>
            <div>
              <h3>Tú decides</h3>
              <p>{{ PAGOS_ACTIVOS ? "Hablas con quien quieres antes de decidir." : "Hablas con quien quieres y no pagas nada durante la beta." }}</p>
            </div>
          </li>
        </ul>
      </AparecerAlVer>
    </section>

    <!-- Banda azul para las personas cuidadoras profesionales -->
    <section v-if="!authStore.estaAutenticado" id="profesionales" class="landing__cta">
      <div class="landing__cta-texto">
        <h2>¿Eres persona cuidadora profesional?</h2>
        <p>Crea tu perfil gratis, di cuándo estás disponible y recibe solicitudes de familias cerca de ti.</p>
      </div>
      <RouterLink to="/registro?rol=cuidador" class="landing__cta-boton">Crear mi perfil</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.landing {
  font-family: var(--font-base);
  color: var(--color-text);
  background-color: var(--color-bg);
  /* El fondo con manchas de color va detrás del contenido, pero delante del color de fondo */
  position: relative;
  isolation: isolate;
  overflow-x: clip;

  & h1,
  & h2,
  & h3 {
    margin: 0;
  }
}

.btn {
  border: none;
  padding: 12px 24px;
  border-radius: var(--radius-pill);
  font-weight: bold;
  cursor: pointer;
  font-family: inherit;
  text-decoration: none;
  display: inline-block;
}

.btn--primary {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}

.btn--secondary {
  background-color: var(--color-white);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

/* Dos manchas de color muy suaves (coral y verde) detrás de la portada, para dar profundidad */
.landing::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 720px;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(circle at 12% 18%, rgba(227, 169, 47, 0.2), transparent 45%),
    radial-gradient(circle at 88% 62%, rgba(46, 125, 91, 0.18), transparent 50%);
}

/* Cabecera como en el prototipo: el texto a la izquierda y la escena a la derecha */
.landing__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 40px;
  max-width: 1280px;
  margin: 0 auto;
  padding: 36px 56px 64px;
  box-sizing: border-box;
}

.landing__hero-content {
  flex: 1 1 520px;
}

.landing__badge {
  display: inline-block;
  margin: 0 0 18px;
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  background-color: var(--color-accent-bg);
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: bold;
}

.landing__hero h1 {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2.4rem, 5vw, 4.1rem);
  line-height: 1.02;
  letter-spacing: -1px;
  margin-bottom: 20px;
}

.landing__hero-text {
  max-width: 560px;
  margin: 0 0 28px;
  font-size: 1.3rem;
  line-height: 1.5;
  color: var(--color-text-muted);
}

.landing__pregunta {
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: bold;
}

/* Las dos tarjetas de la cabecera: azul para el hospital y ocre para casa */
.landing__opciones {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  max-width: 600px;
}

.landing__opcion {
  flex: 1 1 250px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px;
  border-radius: 20px;
  text-decoration: none;
  box-sizing: border-box;
  transition:
    transform var(--dur-med) var(--ease-out),
    box-shadow var(--dur-med) var(--ease-out);
}

.landing__opcion--azul {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}

.landing__opcion--ocre {
  background-color: var(--color-accent);
  color: var(--color-text);
}

.landing__opcion-titulo {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 500;
}

.landing__opcion-texto {
  font-size: 1rem;
  line-height: 1.4;
}

@media (hover: hover) {
  .landing__opcion:hover,
  .landing__opcion:focus-visible {
    transform: translateY(-4px);
    box-shadow: 0 14px 30px rgba(18, 49, 63, 0.16);
  }
}

/* Al cargar la página, cada pieza del texto de la portada sube y aparece, una tras otra */
.landing__hero-content > * {
  animation: entrar var(--dur-slow) var(--ease-out) both;
}

.landing__hero-content > :nth-child(2) {
  animation-delay: 90ms;
}

.landing__hero-content > :nth-child(3) {
  animation-delay: 180ms;
}

.landing__hero-content > :nth-child(4) {
  animation-delay: 270ms;
}

.landing__hero-content > :nth-child(5) {
  animation-delay: 360ms;
}

.landing__hero-content > :nth-child(6) {
  animation-delay: 450ms;
}

/* La escena de la derecha entra desde el lado */
.landing__hero-image {
  flex: 1 1 420px;
  display: flex;
  justify-content: center;
  animation: entrar-lado 800ms var(--ease-out) 200ms both;
}

.landing__escena {
  position: relative;
  width: 440px;
  max-width: 100%;
  height: 460px;
  /* Efecto 3D suave: la escena se inclina con el ratón y cada capa está a una profundidad */
  transform-style: preserve-3d;
  transform: perspective(900px) rotateX(var(--giro-x, 0deg)) rotateY(var(--giro-y, 0deg));
  transition: transform 200ms var(--ease-out);
}

.landing__escena-fondo {
  position: absolute;
  inset: 20px 20px 0 20px;
  border-radius: 50%;
  background-color: var(--color-soft-bg);
  transform: translateZ(-30px);
}

.landing__escena-ocre {
  position: absolute;
  right: 0;
  bottom: 30px;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background-color: var(--color-accent);
  opacity: 0.9;
  transform: translateZ(20px);
}

.landing__escena-logo {
  position: absolute;
  left: 60px;
  top: 90px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background-color: var(--color-white);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 18px 40px rgba(18, 49, 63, 0.14);
  transform: translateZ(50px);
  animation: logo-flota 7s ease-in-out infinite alternate;
}
.landing__escena-logo svg {
  width: 260px;
  height: 260px;
}
/* Las dos personas se inclinan despacio una hacia la otra y vuelven, como un abrazo que respira */
.landing__escena-logo :deep(.logo-x__azul),
.landing__escena-logo :deep(.logo-x__ocre) {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}
.landing__escena-logo :deep(.logo-x__azul) {
  animation: abrazo-azul 5s ease-in-out infinite alternate;
}
.landing__escena-logo :deep(.logo-x__ocre) {
  animation: abrazo-ocre 5s ease-in-out infinite alternate;
}
@keyframes abrazo-azul {
  from {
    transform: rotate(-1.5deg);
  }
  to {
    transform: rotate(2.5deg);
  }
}
@keyframes abrazo-ocre {
  from {
    transform: rotate(1.5deg);
  }
  to {
    transform: rotate(-2.5deg);
  }
}
@keyframes logo-flota {
  from {
    translate: 0 0;
  }
  to {
    translate: 0 -8px;
  }
}

.landing__flota {
  position: absolute;
  padding: 10px 16px;
  border-radius: 16px;
  background-color: var(--color-white);
  font-weight: bold;
  font-size: 0.95rem;
  box-shadow: 0 10px 24px rgba(18, 49, 63, 0.14);
  transform: translateZ(80px);
  animation: flotar 6s ease-in-out infinite alternate;
}

.landing__flota--1 {
  left: 0;
  top: 30px;
}

.landing__flota--2 {
  right: 6px;
  top: 120px;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  animation-delay: -2s;
}

.landing__flota--3 {
  left: 14px;
  bottom: 20px;
  animation-delay: -4s;
}

@keyframes flotar {
  from {
    translate: 0 0;
  }
  to {
    translate: 0 -10px;
  }
}

/* Parte del título lleva un subrayado coral claro que se dibuja de izquierda a derecha */
/* Cada palabra del título sube y se enfoca, una detrás de otra */
.landing__palabra {
  display: inline-block;
  animation: palabra-sube 700ms var(--ease-out) both;
  animation-delay: calc(120ms + var(--i) * 70ms);
}

/* El título entero ya no se anima de golpe: lo hacen sus palabras */
.landing__hero-content > h1 {
  animation: none;
}

.landing__resalte {
  color: var(--color-accent-dark);
}

@keyframes palabra-sube {
  from {
    opacity: 0;
    translate: 0 0.6em;
    filter: blur(6px);
  }
}

@keyframes entrar {
  from {
    opacity: 0;
    translate: 0 24px;
  }
}

@keyframes entrar-lado {
  from {
    opacity: 0;
    translate: 40px 0;
    scale: 0.96;
  }
}

/* Franja azul con el nombre */
.landing__juntos {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  padding: 34px 56px;
  text-align: center;
}

.landing__juntos-texto {
  max-width: 900px;
  margin: 0 auto;
  font-family: var(--font-display);
  font-size: 1.9rem;
  line-height: 1.3;
}

.landing__juntos-texto strong {
  font-weight: 600;
}

/* Así de sencillo: tres tarjetas blancas con un número grande de fondo */
.landing__accion {
  max-width: 1280px;
  margin: 0 auto;
  padding: 76px 56px 0;
  box-sizing: border-box;
  text-align: center;
}

.landing__accion h2 {
  margin-bottom: 12px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.75rem;
}

.landing__accion-texto {
  margin: 0 auto 28px;
  max-width: 520px;
  font-size: 1.15rem;
  line-height: 1.5;
  color: var(--color-text-muted);
}

.landing__accion-escena {
  max-width: 560px;
  margin: 0 auto;
}

.landing__steps {
  max-width: 1280px;
  margin: 0 auto;
  padding: 76px 56px 40px;
  box-sizing: border-box;
}

.landing__steps h2 {
  margin-bottom: 32px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.75rem;
  text-align: center;
}

/* Tres tarjetas en una fila en pantallas anchas y una debajo de otra en tablet y móvil:
   nunca dos arriba y una sola abajo */
.landing__steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.landing__step-card {
  position: relative;
  overflow: hidden;
  padding: 28px 26px 30px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 24px;
}

.landing__step-numero {
  position: absolute;
  right: 16px;
  top: -6px;
  font-family: var(--font-display);
  font-size: 6.9rem;
  font-weight: 600;
  line-height: 1;
  color: var(--color-soft-bg);
}

.landing__step-card h3 {
  position: relative;
  margin: 46px 0 10px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 1.75rem;
}

.landing__step-card p {
  position: relative;
  margin: 0;
  font-size: 1.1rem;
  line-height: 1.5;
  color: var(--color-text-muted);
}

/* Banda azul para las personas cuidadoras profesionales */
.landing__cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  width: calc(100% - 112px);
  max-width: 1168px;
  margin: 56px auto 72px;
  padding: 44px 48px;
  box-sizing: border-box;
  border-radius: 32px;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}

.landing__cta-texto {
  flex: 1 1 420px;
}

.landing__cta h2 {
  margin-bottom: 10px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.5rem;
  line-height: 1.1;
}

.landing__cta p {
  margin: 0;
  font-size: 1.2rem;
  line-height: 1.5;
}

.landing__cta-boton {
  display: inline-flex;
  align-items: center;
  min-height: 56px;
  padding: 0 32px;
  border-radius: 16px;
  background-color: var(--color-accent);
  color: var(--color-text);
  font-weight: bold;
  font-size: 1.1rem;
  text-decoration: none;
}

/* Tú eliges con calma: tres tarjetas suaves, como en el prototipo */
.landing__calma {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 56px;
}

.landing__calma h2 {
  margin-bottom: 32px;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.75rem;
  text-align: center;
}

.landing__calma-lista {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.landing__calma-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 22px;
  border-radius: 20px;
  background-color: var(--color-soft-bg);
}

.landing__calma-icono {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-size: 1.4rem;
  font-weight: bold;
}

.landing__calma-item h3 {
  margin-bottom: 6px;
  font-size: 1.25rem;
}

.landing__calma-item p {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.5;
  color: var(--color-text-muted);
}

@media (max-width: 900px) {
  .landing__steps-grid,
  .landing__calma-lista {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .landing__calma {
    padding: 32px 20px;
  }

  .landing__calma h2 {
    font-size: 1.9rem;
  }
}

/* Quien prefiere menos movimiento no ve ni la entrada ni las etiquetas que flotan */
@media (prefers-reduced-motion: reduce) {
  .landing__hero-content > *,
  .landing__hero-image,
  .landing__palabra,
  .landing__flota,
  .landing__escena-logo,
  .landing__escena-logo :deep(.logo-x__azul),
  .landing__escena-logo :deep(.logo-x__ocre),
  .landing__opcion {
    transition: none;
    animation: none;
  }
  .landing__escena {
    transform: none;
    transition: none;
  }

  .landing__opcion:hover {
    transform: none;
  }
}

@media (max-width: 768px) {
  .landing__hero {
    padding: 24px 20px 40px;
    gap: 24px;
  }

  .landing__hero-text {
    font-size: 1.1rem;
  }

  .landing__juntos {
    padding: 28px 20px;
  }

  .landing__juntos-texto {
    font-size: 1.5rem;
  }

  .landing__accion {
    padding: 48px 20px 0;
  }

  .landing__accion h2 {
    font-size: 1.9rem;
  }

  .landing__steps {
    padding: 48px 20px 24px;
  }

  .landing__steps h2 {
    font-size: 1.9rem;
  }

  .landing__cta {
    width: calc(100% - 40px);
    margin: 40px auto 56px;
    padding: 32px 24px;
  }

  .landing__cta h2 {
    font-size: 1.8rem;
  }
}

/* En móviles pequeños la escena de la derecha sobra: la cabecera se queda en lo importante */
@media (max-width: 640px) {
  .landing__hero-image {
    display: none;
  }
}
</style>