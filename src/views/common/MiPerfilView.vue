<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import UsuarioRepository from "@/repositories/UsuarioRepository";
import { mensajeDeError } from "@/utils/mensajeDeError";
import DosPasosPerfil from "@/components/DosPasosPerfil.vue";

const authStore = useAuthStore();
const router = useRouter();
const usuarioRepository = new UsuarioRepository();

const usuario = ref(null);
const cargando = ref(true);
const error = ref("");

// La inicial del nombre, para el círculo de arriba
const inicial = computed(() => {
  if (!usuario.value || !usuario.value.nombre) {
    return "";
  }
  return usuario.value.nombre.charAt(0).toUpperCase();
});

onMounted(async () => {
  try {
    usuario.value = await usuarioRepository.getById(authStore.id);
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudieron cargar tus datos.");
  } finally {
    cargando.value = false;
  }
});

// Derecho de supresión (RGPD): primero se pide confirmar y después el servidor anonimiza la cuenta
const confirmandoBorrado = ref(false);
const borrando = ref(false);
const errorBorrado = ref("");

async function eliminarCuenta() {
  borrando.value = true;
  errorBorrado.value = "";
  try {
    await usuarioRepository.eliminar(authStore.id);
    authStore.logout();
    router.push("/");
  } catch (err) {
    errorBorrado.value = mensajeDeError(err, "No se pudo eliminar la cuenta.");
  } finally {
    borrando.value = false;
  }
}

function cerrarSesion() {
  authStore.logout();
  router.push("/");
}
</script>

<template>
  <div class="mi-perfil" v-if="usuario">
    <h1>Mi perfil</h1>
    <p class="mi-perfil__subtitle">Tus datos de contacto.</p>

    <section class="mi-perfil__box mi-perfil__cabecera">
      <span class="mi-perfil__avatar" aria-hidden="true">{{ inicial }}</span>
      <h2>{{ usuario.nombre }}</h2>
      <span class="mi-perfil__tipo">{{ usuario.roles.join(", ") }}</span>
    </section>

    <section class="mi-perfil__box mi-perfil__datos">
      <h2 class="mi-perfil__seccion">Tus datos</h2>
      <div class="mi-perfil__fila">
        <span>Correo electrónico</span>
        <strong>{{ usuario.email }}</strong>
      </div>
      <div class="mi-perfil__fila">
        <span>Teléfono</span>
        <strong>{{ usuario.telefono }}</strong>
      </div>
    </section>

    <div class="mi-perfil__box">
      <DosPasosPerfil />
    </div>

    <section class="mi-perfil__box mi-perfil__cuenta" data-testid="zona-cuenta">
      <h2 class="mi-perfil__seccion">Tu cuenta y tus datos</h2>
      <p>
        Puedes descargar todo lo que guardamos de ti desde «Cambiar contraseña».
        Si quieres dejar Xuntinos, puedes eliminar tu cuenta: tus datos personales
        se anonimizan y no se pueden recuperar. Más información en la
        <a href="/privacidad" target="_blank" rel="noopener">política de privacidad</a>.
      </p>

      <button
        v-if="!confirmandoBorrado"
        id="mi-perfil-eliminar"
        type="button"
        class="btn mi-perfil__eliminar"
        @click="confirmandoBorrado = true"
      >
        Eliminar mi cuenta
      </button>

      <div v-else class="mi-perfil__confirmar" role="alert">
        <p><strong>¿Seguro que quieres eliminar tu cuenta?</strong> Esta acción no se puede deshacer.</p>
        <div class="mi-perfil__confirmar-botones">
          <button
            id="mi-perfil-confirmar-eliminar"
            type="button"
            class="btn mi-perfil__eliminar"
            :disabled="borrando"
            @click="eliminarCuenta"
          >
            Sí, eliminar mi cuenta
          </button>
          <button
            id="mi-perfil-cancelar-eliminar"
            type="button"
            class="btn btn--secondary"
            :disabled="borrando"
            @click="confirmandoBorrado = false"
          >
            Cancelar
          </button>
        </div>
      </div>
      <p v-if="errorBorrado" class="mi-perfil__error" role="alert">{{ errorBorrado }}</p>
    </section>

    <div class="mi-perfil__acciones">
      <button class="btn btn--secondary" @click="cerrarSesion">
        Cerrar sesión
      </button>
    </div>
  </div>
  <p v-else-if="error">{{ error }}</p>
  <p v-else>Cargando...</p>
</template>

<style scoped>
.mi-perfil {
  min-height: 100vh;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: var(--gap-lg) 20px;
  /* width: 100% hace falta porque, con margin auto, la caja se encoge al contenido */
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;

  & h1 {
    font-family: var(--font-display);
    color: var(--color-accent-dark);
    font-size: 2.6rem;
    line-height: 1.1;
    margin: 0;
  }
}

.mi-perfil__subtitle {
  color: var(--color-text-muted);
  margin: -12px 0 0;
}

/* Tarjetas blancas lisas, como en el prototipo */
.mi-perfil__box {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 24px 28px;
}

.mi-perfil__cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;

  & h2 {
    margin: 0;
    font-family: var(--font-display);
    color: var(--color-accent-dark);
    font-size: 1.6rem;
    overflow-wrap: anywhere;
  }
}

.mi-perfil__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-family: var(--font-display);
  font-size: 2.4rem;
  font-weight: bold;
}

.mi-perfil__tipo {
  background-color: var(--color-white);
  color: var(--color-accent-dark);
  border: 1px solid var(--color-accent-dark);
  padding: 4px 16px;
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: bold;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.mi-perfil__datos,
.mi-perfil__cuenta {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mi-perfil__seccion {
  margin: 0;
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 1.3rem;
}

.mi-perfil__fila {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  background-color: var(--color-neutral-bg);
  border-radius: var(--radius-input);
  font-size: 1rem;

  & span {
    color: var(--color-text-muted);
  }

  & strong {
    overflow-wrap: anywhere;
    text-align: right;
  }
}

.mi-perfil__cuenta p {
  margin: 0;
  line-height: 1.5;
  color: var(--color-text-muted);
}

.mi-perfil__cuenta a {
  color: var(--color-accent-dark);
  text-decoration: underline;
}

.mi-perfil__eliminar {
  align-self: flex-start;
  background-color: var(--color-white);
  color: var(--color-error);
  border: 2px solid var(--color-error);
  font-weight: bold;
}

.mi-perfil__confirmar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  border-radius: var(--radius-input);

  & p {
    color: var(--color-text);
  }
}

.mi-perfil__confirmar-botones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.mi-perfil__error {
  color: var(--color-error);
  font-weight: bold;
}

/* Cerrar sesión va aparte, a todo el ancho */
.mi-perfil__acciones .btn {
  width: 100%;
}

@media (max-width: 768px) {
  .mi-perfil {
    padding: 24px 16px;
  }

  .mi-perfil h1 {
    font-size: 2.1rem;
  }

  .mi-perfil__box {
    padding: 20px;
  }

  .mi-perfil__fila {
    flex-direction: column;
    gap: 4px;
  }

  .mi-perfil__fila strong {
    text-align: left;
  }
}
</style>
