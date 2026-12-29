<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { RouterLink, useRouter, useRoute } from "vue-router";
import LogoX from "./LogoX.vue";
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
// En pantallas pequeñas los enlaces (Inicio, Buscar...) se esconden tras el botón de las tres rayas
const navegacionAbierta = ref(false);
const barra = ref(null);

function alternarNavegacion() {
  navegacionAbierta.value = !navegacionAbierta.value;
  menuAbierto.value = false;
}

function alternarCuenta() {
  menuAbierto.value = !menuAbierto.value;
  navegacionAbierta.value = false;
}

function cerrarNavegacion() {
  navegacionAbierta.value = false;
}// Un toque fuera de la barra o la tecla Escape cierran el menú de los enlaces
function cerrarSiClicFuera(evento) {
  if (barra.value && !barra.value.contains(evento.target)) {
    navegacionAbierta.value = false;
  }
}

function cerrarConEscape(evento) {
  if (evento.key === "Escape") {
    navegacionAbierta.value = false;
  }
}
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
  document.addEventListener("click", cerrarSiClicFuera);
  document.addEventListener("keydown", cerrarConEscape);
  temporizadorMensajes = setInterval(cargarMensajesSinLeer, INTERVALO_MENSAJES_MS);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", actualizarSombra);
  document.removeEventListener("click", cerrarSiClicFuera);
  document.removeEventListener("keydown", cerrarConEscape);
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
watch(() => route.path, cerrarNavegacion);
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
  <header
    ref="barra"
    class="navbar-barra"
    :class="{ 'navbar-barra--sombra': conSombra, 'navbar-barra--menu': navegacionAbierta }"
  >
  <nav class="navbar" :class="authStore.estaAutenticado ? 'navbar--sesion' : 'navbar--visita'">
    <RouterLink to="/" class="navbar__logo">
      <span class="navbar__logo-icon">
        <LogoX />
      </span>
      <span>Xuntinos</span>
    </RouterLink>

    <div class="navbar__links" v-if="authStore.estaAutenticado">
      <button
        type="button"
        class="navbar__hamburguesa"
        :class="{ 'navbar__hamburguesa--abierta': navegacionAbierta }"
        :aria-label="navegacionAbierta ? 'Cerrar el menú de navegación' : 'Abrir el menú de navegación'"
        :aria-expanded="navegacionAbierta"
        aria-controls="navbar-enlaces"
        @click="alternarNavegacion"
      >
        <span class="navbar__hamburguesa-barra"></span>
        <span class="navbar__hamburguesa-barra"></span>
        <span class="navbar__hamburguesa-barra"></span>
      </button>

      <div
        id="navbar-enlaces"
        class="navbar__enlaces"
        :class="{ 'navbar__enlaces--abierto': navegacionAbierta }"
        @click.self="cerrarNavegacion"
      >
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
      </div>

      <div class="navbar__account">
        <button
          type="button"
          class="navbar__avatar"
          aria-label="Abrir menú de mi cuenta"
          :title="authStore.email"
          @click="alternarCuenta"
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
  box-shadow: 0 4px 16px rgba(18, 49, 63, 0.08);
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
  /* El hueco entre las dos figuras del logo toma el color del círculo */
  --logo-hueco: var(--color-accent-bg);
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

/* La familia lleva un círculo con su inicial antes del nombre, igual que la persona cuidadora
   lleva el de su foto: así las dos cuentas se ven con el mismo icono */
.navbar__inicial {
  order: -1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
  font-size: 1.1rem;
  font-weight: bold;
}
.navbar__enlaces {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* El botón de las tres rayas solo se ve en tablet y móvil */
.navbar__hamburguesa {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--color-accent-dark);
  border-radius: 12px;
  background-color: var(--color-accent-dark);
  cursor: pointer;
}

.navbar__hamburguesa-barra {
  display: block;
  width: 20px;
  height: 2px;
  border-radius: 2px;
  background-color: var(--color-white);
  transition:
    transform var(--dur-fast) var(--ease-out),
    opacity var(--dur-fast) var(--ease-out);
}

/* Abierto, las tres rayas se convierten en una cruz */
.navbar__hamburguesa--abierta .navbar__hamburguesa-barra:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.navbar__hamburguesa--abierta .navbar__hamburguesa-barra:nth-child(2) {
  opacity: 0;
}

.navbar__hamburguesa--abierta .navbar__hamburguesa-barra:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

@media (max-width: 900px) {
  .navbar__nombre {
    display: none;
  }

  .navbar__hamburguesa {
    display: flex;
    order: 2;
  }

  .navbar__account {
    order: 1;
    margin-left: 0;
  }

  /* Abierto, el menú baja desde arriba con la altura justa de sus enlaces: fondo azul algo transparente
     (la página asoma por detrás y por debajo) y la página actual subrayada en ocre */
  .navbar__enlaces {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    max-height: 100%;
    z-index: 20;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 88px 28px 24px;
    overflow-y: auto;
    background-color: color-mix(in srgb, var(--color-accent-dark) 94%, transparent);
    backdrop-filter: blur(8px);
    border-radius: 0 0 24px 24px;
    box-shadow: 0 12px 32px rgba(18, 49, 63, 0.25);
  }

  .navbar__enlaces--abierto {
    display: flex;
    animation: panel-aparece var(--dur-med) var(--ease-out) both;
  }

  .navbar__enlaces .navbar__link {
    display: flex;
    align-items: center;
    padding: 8px 0;
    font-family: var(--font-display);
    font-size: 1.8rem;
    font-weight: 600;
    line-height: 1.2;
    color: var(--color-white);
    background: none;
    border-radius: 0;
  }

  .navbar__enlaces .navbar__link:hover {
    background: none;
    color: var(--color-accent);
  }

  .navbar__enlaces .navbar__link.router-link-exact-active {
    background: none;
    color: var(--color-white);
    text-decoration: underline;
    text-decoration-color: var(--color-accent);
    text-decoration-thickness: 3px;
    text-underline-offset: 8px;
  }

  .navbar__enlaces .navbar__aviso {
    background-color: var(--color-accent);
    color: var(--color-accent-dark);
  }

  /* El logotipo, el botón y la cuenta quedan por encima del fondo azul, en blanco.
     La barra pierde su desenfoque mientras tanto: si no, el menú no cubriría toda la pantalla */
  .navbar__logo,
  .navbar__hamburguesa,
  .navbar__account {
    position: relative;
    z-index: 21;
  }

  .navbar-barra--menu {
    backdrop-filter: none;
    background-color: transparent;
    border-bottom-color: transparent;
    box-shadow: none;
  }

  .navbar-barra--menu .navbar__logo {
    color: var(--color-white);
  }

  /* Abierto, el botón pasa a ocre para que se vea sobre el fondo azul */
  .navbar-barra--menu .navbar__hamburguesa {
    background-color: var(--color-accent);
    border-color: var(--color-accent);
  }

  .navbar-barra--menu .navbar__hamburguesa-barra {
    background-color: var(--color-accent-dark);
  }

  .navbar-barra--menu .navbar__avatar {
    border-color: rgba(255, 255, 255, 0.6);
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
  min-width: 260px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card-hover);
  padding: 8px;
  /* El menú se despliega desde la esquina del avatar */
  transform-origin: top right;
  animation: menu-aparece var(--dur-fast) var(--ease-out) both;
}

@keyframes panel-aparece {
  from {
    opacity: 0;
  }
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
  /* Un correo largo se parte donde haga falta, pero las palabras de abajo no */
  overflow-wrap: anywhere;
}

.navbar__menu-role {
  display: block;
  overflow-wrap: normal;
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
  .navbar__menu,
  .navbar__enlaces--abierto {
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
    padding: 12px 20px;
  }

  /* Quien aún no ha iniciado sesión ve sus dos enlaces debajo del logo */
  .navbar--visita {
    flex-direction: column;
    gap: 12px;
    padding: 16px 20px;
  }

  .navbar--visita .navbar__links {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>