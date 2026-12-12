<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { RouterLink, useRouter, useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth";
import CuidadorRepository from "@/repositories/CuidadorRepository";
import UsuarioRepository from "@/repositories/UsuarioRepository";
import SolicitudRepository from "@/repositories/SolicitudRepository";
import PagoRepository from "@/repositories/PagoRepository";
import { PAGOS_ACTIVOS } from "@/utils/funcionesBeta";
import MensajeRepository from "@/repositories/MensajeRepository";
import FotoCuidador from "@/components/FotoCuidador.vue";

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const cuidadorRepository = new CuidadorRepository();
const usuarioRepository = new UsuarioRepository();
const solicitudRepository = new SolicitudRepository();
const pagoRepository = new PagoRepository();
const mensajeRepository = new MensajeRepository();

const menuAbierto = ref(false);

// La barra se queda fija arriba. Cuando se ha bajado un poco la página, se le pone una sombra
const conSombra = ref(false);

function actualizarSombra() {
  conSombra.value = window.scrollY > 8;
}

// Cada cuánto se pregunta si hay mensajes nuevos en el chat
const INTERVALO_MENSAJES_MS = 30000;
let temporizadorMensajes = null;

onMounted(() => {
  actualizarSombra();
  window.addEventListener("scroll", actualizarSombra, { passive: true });
  temporizadorMensajes = setInterval(cargarMensajesSinLeer, INTERVALO_MENSAJES_MS);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", actualizarSombra);
  clearInterval(temporizadorMensajes);
});
const nombre = ref("");
const avisos = ref(0);
// Mensajes del chat que la persona todavía no ha leído (se suman al número del menú)
const mensajesSinLeer = ref(0);
const avisosTotal = computed(() => avisos.value + mensajesSinLeer.value);

const esPantallaAcceso = computed(
  () => route.path === "/login" || route.path === "/registro",
);

// La inicial del avatar sale del nombre y, mientras no se haya cargado, del correo
const inicial = computed(() => {
  if (nombre.value) {
    return nombre.value.trim().charAt(0).toUpperCase();
  }
  return authStore.email ? authStore.email.charAt(0).toUpperCase() : "?";
});

const tipoCuenta = computed(() => {
  if (authStore.rol === "FAMILIA") {
    return "Cuenta de solicitante";
  }
  if (authStore.rol === "ADMIN") {
    return "Cuenta de administración";
  }
  return "Cuenta de persona cuidadora";
});

// Carga el nombre (y la foto si es cuidador) para enseñarlos en el menú
async function cargarDatosCuenta() {
  if (!authStore.estaAutenticado) {
    nombre.value = "";
    return;
  }

  try {
    const usuario = await usuarioRepository.getById(authStore.id);
    nombre.value = usuario.nombre;

    if (authStore.rol === "CUIDADOR") {
      const perfil = await cuidadorRepository.getMiPerfil();
      authStore.setFoto(perfil.foto || "");
    }
  } catch (err) {
    console.error("No se pudieron cargar los datos de tu cuenta", err);
  }
}

// Cuenta las solicitudes que necesitan tu atención:
// el cuidador, las pendientes de responder;
// la familia, las completadas que todavía no ha pagado
// (el pago solo se puede hacer cuando el cuidador completa la solicitud);
// el administrador no tiene solicitudes propias (sus avisos están en el panel)
async function cargarAvisos() {
  if (!authStore.estaAutenticado) {
    avisos.value = 0;
    return;
  }

  if (authStore.rol === "ADMIN") {
    avisos.value = 0;
    return;
  }

  try {
    const solicitudes = await solicitudRepository.getMisSolicitudes();

    if (authStore.rol === "CUIDADOR") {
      avisos.value = solicitudes.filter((s) => s.estado === "PENDIENTE").length;
    } else if (!PAGOS_ACTIVOS) {
      // Sin pagos no hay pagos pendientes que avisar
      avisos.value = 0;
    } else {
      const pagos = await pagoRepository.getMisPagos();
      const idsPagados = pagos
        .filter((pago) => pago.estado === "COMPLETADO")
        .map((pago) => pago.solicitudId);
      avisos.value = solicitudes.filter(
        (s) => s.estado === "COMPLETADA" && !idsPagados.includes(s.id),
      ).length;
    }
  } catch (err) {
    avisos.value = 0;
    console.error("No se pudieron cargar los avisos", err);
  }
}

// Pregunta al servidor cuántos mensajes sin leer hay. Si falla, simplemente no se enseña el número
async function cargarMensajesSinLeer() {
  // El administrador no usa el chat y sin sesión no hay mensajes
  if (!authStore.estaAutenticado || authStore.rol === "ADMIN") {
    mensajesSinLeer.value = 0;
    return;
  }

  // Con la pestaña en segundo plano no hace falta preguntar
  if (document.hidden) {
    return;
  }

  try {
    const respuesta = await mensajeRepository.getNoLeidos();
    mensajesSinLeer.value = respuesta.total;
  } catch (err) {
    mensajesSinLeer.value = 0;
  }
}

// Se vuelve a cargar al cambiar de página (por ejemplo, después de editar la foto)
watch(() => route.path, cargarDatosCuenta, { immediate: true });
watch(() => route.path, cargarAvisos, { immediate: true });
watch(() => route.path, cargarMensajesSinLeer, { immediate: true });

function handleLogout() {
  menuAbierto.value = false;
  authStore.logout();
  // Quien cierra la sesión ha terminado: se le lleva a la portada, no al formulario de login
  router.push("/");
}

async function verMiPerfilPublico() {
  try {
    const perfil = await cuidadorRepository.getMiPerfil();
    router.push(`/cuidador/${perfil.id}`);
  } catch (err) {
    console.error("No se pudo cargar tu perfil público", err);
  }
}

function irAEditarPerfil() {
  menuAbierto.value = false;
  router.push("/editar-perfil");
}

function irAMiCalendario() {
  menuAbierto.value = false;
  router.push("/mi-calendario");
}

function irAEditarDatos() {
  menuAbierto.value = false;
  router.push("/editar-datos");
}

function irASugerencias() {
  menuAbierto.value = false;
  router.push("/sugerencias");
}

function irACambiarPassword() {
  menuAbierto.value = false;
  router.push("/cambiar-password");
}

function irAMiPerfil() {
  menuAbierto.value = false;
  if (authStore.rol === "FAMILIA") {
    router.push("/mi-perfil");
  } else {
    verMiPerfilPublico();
  }
}
</script>

<template>
  <header class="navbar-barra" :class="{ 'navbar-barra--sombra': conSombra }">
  <nav class="navbar">
    <RouterLink to="/" class="navbar__logo">
      <span class="navbar__logo-icon">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-accent)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
          />
          <path
            d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"
          />
          <path d="m18 15-2-2" />
          <path d="m15 18-2-2" />
        </svg>
      </span>
      <span>Acompáñame</span>
    </RouterLink>

    <div class="navbar__links" v-if="authStore.estaAutenticado">
      <RouterLink to="/" class="navbar__link">Inicio</RouterLink>
      <RouterLink
        v-if="authStore.rol === 'FAMILIA'"
        to="/buscar"
        class="navbar__link"
        >Buscar</RouterLink
      >
      <RouterLink
        v-if="authStore.rol === 'FAMILIA'"
        to="/solicitudes"
        class="navbar__link"
      >
        Solicitudes
        <span v-if="avisosTotal > 0" class="navbar__aviso">{{ avisosTotal }}</span>
      </RouterLink>
      <RouterLink
        v-if="PAGOS_ACTIVOS && authStore.rol === 'FAMILIA'"
        to="/pagos"
        class="navbar__link"
        >Pagos</RouterLink
      >
      <RouterLink
        v-if="authStore.rol === 'CUIDADOR'"
        to="/solicitudes-cuidador"
        class="navbar__link"
      >
        Solicitudes
        <span v-if="avisosTotal > 0" class="navbar__aviso">{{ avisosTotal }}</span>
      </RouterLink>
      <RouterLink
        v-if="authStore.rol === 'ADMIN'"
        to="/admin"
        class="navbar__link"
        >Panel</RouterLink
      >
      <RouterLink
        v-if="authStore.rol !== 'ADMIN'"
        to="/historial"
        class="navbar__link"
        >Historial</RouterLink
      >

      <div class="navbar__account">
        <button
          type="button"
          class="navbar__avatar"
          aria-label="Abrir menú de mi cuenta"
          :title="authStore.email"
          @click="menuAbierto = !menuAbierto"
        >
          <FotoCuidador
            v-if="authStore.rol === 'CUIDADOR'"
            :foto="authStore.foto"
            :nombre="nombre"
            :tamano="40"
          />
          <!-- Nombre completo (o la inicial si aún no ha cargado o en pantallas pequeñas) -->
          <span v-if="nombre" class="navbar__nombre">{{ nombre }}</span>
          <span v-if="authStore.rol !== 'CUIDADOR'" class="navbar__inicial">{{ inicial }}</span>
        </button>

        <template v-if="menuAbierto">
          <div class="navbar__overlay" @click="menuAbierto = false"></div>
          <div class="navbar__menu">
            <div class="navbar__menu-header">
              {{ nombre || authStore.email }}
              <span class="navbar__menu-role">{{ tipoCuenta }}</span>
            </div>
            <button
              v-if="authStore.rol !== 'ADMIN'"
              type="button"
              class="navbar__menu-item"
              @click="irAMiPerfil"
            >
              Mi perfil
            </button>
            <button
              v-if="authStore.rol === 'CUIDADOR'"
              type="button"
              class="navbar__menu-item"
              @click="irAEditarPerfil"
            >
              Editar mi perfil
            </button>
            <button
              v-if="authStore.rol === 'CUIDADOR'"
              type="button"
              class="navbar__menu-item"
              id="mi-calendario"
              @click="irAMiCalendario"
            >
              Mi calendario
            </button>
            <button
              v-if="authStore.rol !== 'ADMIN'"
              type="button"
              class="navbar__menu-item"
              id="editar-datos"
              @click="irAEditarDatos"
            >
              Editar mis datos
            </button>
            <button
              v-if="authStore.rol !== 'ADMIN'"
              type="button"
              class="navbar__menu-item"
              id="enviar-sugerencia"
              @click="irASugerencias"
            >
              Enviar una sugerencia
            </button>
            <button
              type="button"
              class="navbar__menu-item"
              id="cambiar-password"
              @click="irACambiarPassword"
            >
              Cambiar contraseña
            </button>
            <button
              type="button"
              class="navbar__menu-item"
              @click="handleLogout"
            >
              Cerrar sesión
            </button>
          </div>
        </template>
      </div>
    </div>

    <div class="navbar__links" v-else-if="!esPantallaAcceso">
      <RouterLink to="/login" class="navbar__link">Iniciar sesión</RouterLink>
      <RouterLink to="/registro" class="navbar__cta">Registrarme</RouterLink>
    </div>
  </nav>
  </header>
</template>

<style scoped>
/* La barra ocupa todo el ancho, se queda fija arriba y deja ver un poco el contenido que pasa por detrás */
.navbar-barra {
  position: sticky;
  top: 0;
  z-index: 30;
  background-color: color-mix(in srgb, var(--color-bg) 85%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid transparent;
  transition:
    box-shadow var(--dur-med) var(--ease-out),
    border-color var(--dur-med) var(--ease-out);
}

/* Al bajar la página aparece una línea y una sombra suave que separan la barra del contenido */
.navbar-barra--sombra {
  border-bottom-color: var(--color-border);
  box-shadow: 0 4px 16px rgba(26, 46, 42, 0.08);
}

.navbar {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 16px 24px;
  max-width: 1152px;
  margin: 0 auto;
  font-family: var(--font-base);
}

.navbar__logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: -0.01em;
  text-decoration: none;
  color: var(--color-text);
}

.navbar__logo-icon {
  background-color: var(--color-accent-bg);
  border-radius: 50%;
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--dur-med) var(--ease-out);
}

/* El corazón crece junto con el círculo */
.navbar__logo-icon svg {
  width: 26px;
  height: 26px;
}

/* Al pasar el ratón por el logo, el icono se inclina un poco */
.navbar__logo:hover .navbar__logo-icon {
  transform: rotate(-10deg) scale(1.1);
}

.navbar__links {
  display: flex;
  align-items: center;
  gap: 6px;
}

.navbar__link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 1rem;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.navbar__link:hover {
  background-color: var(--color-neutral-bg);
  color: var(--color-text);
}

.navbar__link.router-link-exact-active {
  background-color: var(--color-secondary-bg);
  color: var(--color-text);
}

.navbar__aviso {
  display: inline-block;
  min-width: 20px;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: var(--radius-pill);
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-size: 0.8rem;
  text-align: center;
  /* Cuando aparece un aviso nuevo, sale con un pequeño salto */
  animation: aviso-aparece var(--dur-med) var(--ease-out) both;
}

@keyframes aviso-aparece {
  from {
    opacity: 0;
    scale: 0.5;
  }
}

.navbar__cta {
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  text-decoration: none;
  font-size: 0.95rem;
  padding: 10px 20px;
  border-radius: var(--radius-pill);
  margin-left: 6px;
}

.navbar__account {
  position: relative;
  margin-left: 10px;
}

.navbar__avatar {
  min-width: 44px;
  height: 44px;
  border-radius: 22px;
  gap: 8px;
  padding: 0 !important;
  border: 2px solid var(--color-accent-dark);
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-weight: bold;
  font-size: 1rem;
  font-family: inherit;
  cursor: pointer;
  padding: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out);
}

.navbar__nombre {
  font-size: 0.95rem;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 14px 0 10px;
}

.navbar__inicial {
  display: none;
}

/* Si no hay nombre cargado todavía, se ve la inicial como antes */
.navbar__avatar:not(:has(.navbar__nombre)) .navbar__inicial {
  display: inline;
}

@media (max-width: 900px) {
  .navbar__nombre {
    display: none;
  }
  .navbar__inicial {
    display: inline !important;
  }
}

.navbar__avatar:hover {
  background-color: var(--color-accent-hover);
  border-color: var(--color-accent-hover);
}

.navbar__overlay {
  position: fixed;
  inset: 0;
  z-index: 10;
}

.navbar__menu {
  position: absolute;
  right: 0;
  top: 54px;
  z-index: 20;
  min-width: 230px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card-hover);
  padding: 8px;
  /* El menú se despliega desde la esquina del avatar */
  transform-origin: top right;
  animation: menu-aparece var(--dur-fast) var(--ease-out) both;
}

@keyframes menu-aparece {
  from {
    opacity: 0;
    translate: 0 -6px;
    scale: 0.97;
  }
}

.navbar__menu-header {
  display: block;
  padding: 8px 12px;
  font-weight: bold;
  font-size: 0.95rem;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 6px;
  word-break: break-all;
}

.navbar__menu-role {
  display: block;
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.navbar__menu-item {
  display: block;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 10px 12px;
  border-radius: var(--radius-input);
  font-family: inherit;
  font-size: 1rem;
  color: var(--color-text);
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

/* Al pasar el ratón (o al llegar con el teclado) la opción se pone en naranja suave */
.navbar__menu-item:focus-visible {
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
}

@media (hover: hover) {
  .navbar__menu-item:hover {
    background-color: var(--color-accent-bg);
    color: var(--color-accent-dark);
  }
}

/* Quien prefiere menos movimiento no ve el salto del aviso, el menú desplegándose ni el logo inclinándose */
@media (prefers-reduced-motion: reduce) {
  .navbar__aviso,
  .navbar__menu {
    animation: none;
  }

  .navbar__logo:hover .navbar__logo-icon {
    transform: none;
  }
}

@media (max-width: 768px) {
  .navbar__logo {
    font-size: 1.4rem;
  }

  .navbar {
    flex-direction: column;
    gap: 12px;
    padding: 16px 20px;
  }

  .navbar__links {
    flex-wrap: wrap;
    justify-content: center;
  }

  /* En el móvil el avatar se coloca arriba a la derecha, a la altura del logo */
  .navbar__account {
    position: absolute;
    top: 12px;
    right: 20px;
    margin-left: 0;
  }
}
</style>