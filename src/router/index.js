import { createRouter, createWebHistory } from "vue-router";
import pinia from "../pinia/pinia";
import { PAGOS_ACTIVOS } from "../utils/funcionesBeta";
import { useAuthStore } from "../stores/auth";
import LandingView from "../views/common/LandingView.vue";
import { aplicarMeta } from "../utils/metaPagina";

// Todas las pantallas menos la portada se cargan solo cuando se visitan (carga bajo demanda),
// para que la primera visita descargue menos código
// Las rutas con meta.requiereLogin solo se pueden ver con la sesión iniciada
// Las rutas con meta.rol solo las puede ver ese rol (FAMILIA, CUIDADOR o ADMIN)
// Las rutas con meta.roles las pueden ver varios roles (por ejemplo ["FAMILIA", "CUIDADOR"])
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "landing", component: LandingView },
    { path: "/login", name: "login", component: () => import("../views/auth/LoginView.vue"), meta: { titulo: "Iniciar sesión", descripcion: "Inicia sesión en Xuntinos para gestionar tus solicitudes de cuidado." } },
    { path: "/registro", name: "registro", component: () => import("../views/auth/RegisterView.vue"), meta: { titulo: "Crear cuenta", descripcion: "Crea tu cuenta en Xuntinos como familia o como persona cuidadora." } },
    { path: "/olvide-password", name: "olvide-password", component: () => import("../views/auth/OlvidePasswordView.vue"), meta: { titulo: "Recuperar contraseña", descripcion: "Pide un enlace para elegir una contraseña nueva en Xuntinos." } },
    { path: "/restablecer-password", name: "restablecer-password", component: () => import("../views/auth/RestablecerPasswordView.vue"), meta: { titulo: "Elegir contraseña nueva", descripcion: "Elige una contraseña nueva para tu cuenta de Xuntinos." } },
    { path: "/confirmar-email", name: "confirmar-email", component: () => import("../views/auth/ConfirmarEmailView.vue"), meta: { titulo: "Confirmar correo", descripcion: "Confirma tu correo electrónico para activar tu cuenta de Xuntinos." } },
    { path: "/buscar", name: "buscar", component: () => import("../views/family/BuscarView.vue"), meta: { titulo: "Buscar personas cuidadoras", descripcion: "Busca personas cuidadoras de confianza por ciudad, tipo de cuidado y valoraciones." } },
    { path: "/cuidador/:id", name: "perfil-cuidador", component: () => import("../views/family/PerfilCuidadorView.vue"), meta: { titulo: "Perfil de la persona cuidadora", descripcion: "Conoce la experiencia y las valoraciones de esta persona cuidadora." } },
    { path: "/aviso-legal", name: "aviso-legal", component: () => import("../views/common/AvisoLegalView.vue"), meta: { titulo: "Aviso legal", descripcion: "Información legal de Xuntinos." } },
    { path: "/privacidad", name: "privacidad", component: () => import("../views/common/PrivacidadView.vue"), meta: { titulo: "Política de privacidad", descripcion: "Cómo trata Xuntinos tus datos personales." } },
    { path: "/terminos", name: "terminos", component: () => import("../views/common/TerminosView.vue"), meta: { titulo: "Términos y condiciones", descripcion: "Condiciones de uso de Xuntinos." } },
    { path: "/solicitudes-cuidador", name: "solicitudes-cuidador", component: () => import("../views/caregiver/SolicitudesCuidadorView.vue"), meta: { titulo: "Solicitudes recibidas", requiereLogin: true, rol: "CUIDADOR" } },
    { path: "/editar-perfil", name: "editar-perfil", component: () => import("../views/caregiver/EditarPerfilView.vue"), meta: { titulo: "Editar mi perfil", requiereLogin: true, rol: "CUIDADOR" } },
    { path: "/mi-calendario", name: "mi-calendario", component: () => import("../views/caregiver/MiCalendarioView.vue"), meta: { titulo: "Mi calendario", requiereLogin: true, rol: "CUIDADOR" } },
    { path: "/historial", name: "historial", component: () => import("../views/common/HistorialView.vue"), meta: { titulo: "Historial", requiereLogin: true } },
    { path: "/solicitar/:id", name: "solicitar", component: () => import("../views/family/SolicitarServicioView.vue"), meta: { titulo: "Solicitar cuidado", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/confirmacion", name: "confirmacion", component: () => import("../views/family/ConfirmacionView.vue"), meta: { titulo: "Solicitud enviada", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/valorar/:id", name: "valorar", component: () => import("../views/family/ValorarView.vue"), meta: { titulo: "Valorar el servicio", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/mi-perfil", name: "mi-perfil", component: () => import("../views/common/MiPerfilView.vue"), meta: { titulo: "Mi perfil", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/editar-datos", name: "editar-datos", component: () => import("../views/common/EditarDatosView.vue"), meta: { titulo: "Editar mis datos", requiereLogin: true } },
    { path: "/cambiar-password", name: "cambiar-password", component: () => import("../views/common/CambiarPasswordView.vue"), meta: { titulo: "Cambiar contraseña", requiereLogin: true } },
    { path: "/sugerencias", name: "sugerencias", component: () => import("../views/common/EnviarSugerenciaView.vue"), meta: { titulo: "Enviar una sugerencia", requiereLogin: true, roles: ["FAMILIA", "CUIDADOR"] } },
    { path: "/solicitudes", name: "solicitudes", component: () => import("../views/family/SolicitudesFamiliaView.vue"), meta: { titulo: "Mis solicitudes", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/chat/:id", name: "chat", component: () => import("../views/common/ChatView.vue"), meta: { titulo: "Chat de la solicitud", requiereLogin: true, roles: ["FAMILIA", "CUIDADOR"] } },
    { path: "/pagos", name: "pagos", component: () => import("../views/family/PagosView.vue"), beforeEnter: () => PAGOS_ACTIVOS || "/", meta: { titulo: "Mis pagos", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/pagar/:id", name: "pagar", component: () => import("../views/family/CheckoutView.vue"), beforeEnter: () => PAGOS_ACTIVOS || "/", meta: { titulo: "Pagar", requiereLogin: true, rol: "FAMILIA" } },
    { path: "/admin", name: "admin", component: () => import("../views/admin/AdminView.vue"), meta: { titulo: "Administración", requiereLogin: true, rol: "ADMIN" } },
    // Va la última: recoge cualquier dirección que no exista
    { path: "/:pathMatch(.*)*", name: "no-encontrado", component: () => import("../views/common/NoEncontradoView.vue"), meta: { titulo: "Página no encontrada" } },
  ],
});

router.beforeEach((to) => {
  const authStore = useAuthStore(pinia);

  // Si la ruta pide sesión y no hay, se manda al login
  if (to.meta.requiereLogin && !authStore.estaAutenticado) {
    return { name: "login" };
  }

  // Si la ruta es solo para un rol y el usuario tiene otro, se manda al inicio
  if (to.meta.rol && to.meta.rol !== authStore.rol) {
    return { name: "landing" };
  }

  // Lo mismo si la ruta admite varios roles y el usuario no tiene ninguno de ellos
  if (to.meta.roles && !to.meta.roles.includes(authStore.rol)) {
    return { name: "landing" };
  }
});

// Al terminar cada navegación se pone el título y la descripción de la página
router.afterEach((to) => {
  aplicarMeta(to.meta);
});

export default router;