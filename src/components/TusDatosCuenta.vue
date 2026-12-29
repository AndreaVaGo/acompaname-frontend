<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import UsuarioRepository from "@/repositories/UsuarioRepository";
import { useAuthStore } from "@/stores/auth";
import { mensajeDeError } from "@/utils/mensajeDeError";

// Derechos RGPD de acceso, portabilidad y supresión, para cualquier persona con cuenta
// (familia o persona cuidadora): descargar todos sus datos y eliminar la cuenta.
const authStore = useAuthStore();
const router = useRouter();
const usuarioRepository = new UsuarioRepository();

// ACOM-267: descargar todos los datos de la cuenta en un archivo JSON
const descargando = ref(false);
const errorDescarga = ref("");
const descargaHecha = ref(false);

async function descargarMisDatos() {
  errorDescarga.value = "";
  descargaHecha.value = false;
  descargando.value = true;
  try {
    const datos = await usuarioRepository.descargarMisDatos(authStore.id);
    const archivo = new Blob([JSON.stringify(datos, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "mis-datos-xuntinos.json";
    enlace.click();
    URL.revokeObjectURL(url);
    descargaHecha.value = true;
  } catch (err) {
    errorDescarga.value = mensajeDeError(err, "No se pudieron descargar tus datos.");
  } finally {
    descargando.value = false;
  }
}

// Derecho de supresión: primero se pide confirmar y después el servidor anonimiza la cuenta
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
</script>

<template>
  <section class="tus-datos" data-testid="zona-cuenta">
    <h2>Tus datos y tu cuenta</h2>

    <div class="tus-datos__bloque">
      <h3>Descargar mis datos</h3>
      <p>
        Descarga en un archivo todo lo que Xuntinos guarda de ti: tu cuenta, tu perfil,
        tus solicitudes, valoraciones y los mensajes que has escrito. No incluye tu contraseña.
      </p>
      <p v-if="descargaHecha" class="tus-datos__ok" role="status">
        Archivo descargado. Guárdalo en un sitio seguro: contiene datos personales.
      </p>
      <p v-if="errorDescarga" class="tus-datos__error" role="alert">{{ errorDescarga }}</p>
      <button
        id="descargar-datos"
        type="button"
        class="btn btn--secondary"
        :disabled="descargando"
        @click="descargarMisDatos"
      >
        {{ descargando ? "Preparando el archivo…" : "Descargar mis datos" }}
      </button>
    </div>

    <div class="tus-datos__bloque">
      <h3>Eliminar mi cuenta</h3>
      <p>
        Si quieres dejar Xuntinos, puedes eliminar tu cuenta: tus datos personales se
        anonimizan y no se pueden recuperar. Más información en la
        <a href="/privacidad" target="_blank" rel="noopener">política de privacidad</a>.
      </p>

      <button
        v-if="!confirmandoBorrado"
        id="eliminar-cuenta"
        type="button"
        class="btn tus-datos__eliminar"
        @click="confirmandoBorrado = true"
      >
        Eliminar mi cuenta
      </button>

      <div v-else class="tus-datos__confirmar" role="alert">
        <p><strong>¿Seguro que quieres eliminar tu cuenta?</strong> Esta acción no se puede deshacer.</p>
        <div class="tus-datos__botones">
          <button
            id="confirmar-eliminar-cuenta"
            type="button"
            class="btn tus-datos__eliminar"
            :disabled="borrando"
            @click="eliminarCuenta"
          >
            Sí, eliminar mi cuenta
          </button>
          <button
            id="cancelar-eliminar-cuenta"
            type="button"
            class="btn btn--secondary"
            :disabled="borrando"
            @click="confirmandoBorrado = false"
          >
            Cancelar
          </button>
        </div>
      </div>
      <p v-if="errorBorrado" class="tus-datos__error" role="alert">{{ errorBorrado }}</p>
    </div>
  </section>
</template>

<style scoped>
/* Tarjeta blanca lisa, como en el prototipo */
.tus-datos {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 24px 32px 28px;

  & h2 {
    margin: 0;
    font-family: var(--font-display);
    color: var(--color-accent-dark);
    font-size: 1.3rem;
  }
}

.tus-datos__bloque {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;

  & h3 {
    margin: 0;
    font-size: 1rem;
  }

  & p {
    margin: 0;
    line-height: 1.5;
    color: var(--color-text-muted);
  }

  & a {
    color: var(--color-accent-dark);
    text-decoration: underline;
  }
}

.tus-datos__ok {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  border-radius: var(--radius-input);
  padding: 10px 14px;
}

.tus-datos__error {
  color: var(--color-error);
  font-weight: bold;
}

.tus-datos__eliminar {
  background-color: var(--color-white);
  color: var(--color-error);
  border: 2px solid var(--color-error);
  font-weight: bold;
}

.tus-datos__confirmar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
  padding: 16px 18px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  border-radius: var(--radius-input);

  & p {
    color: var(--color-text);
  }
}

.tus-datos__botones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 768px) {
  .tus-datos {
    padding: 20px;
  }
}
</style>
