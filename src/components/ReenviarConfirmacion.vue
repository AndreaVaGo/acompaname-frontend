<script setup>
import { ref } from "vue";
import AuthRepository from "@/repositories/AuthRepository";
import { mensajeDeError } from "@/utils/mensajeDeError";

// Botón para pedir otra vez el correo de confirmación (ACOM-266).
// Lo usan el registro (al terminar) y el login (si la cuenta aún no está confirmada)
const props = defineProps({
  email: { type: String, required: true },
});

const authRepository = new AuthRepository();
const enviando = ref(false);
const aviso = ref("");
const error = ref("");

async function reenviar() {
  aviso.value = "";
  error.value = "";
  if (!props.email) {
    error.value = "Escribe tu correo electrónico para poder reenviarlo.";
    return;
  }
  enviando.value = true;
  try {
    // El servidor contesta siempre lo mismo, exista o no el correo
    aviso.value = await authRepository.reenviarConfirmacion(props.email);
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudo reenviar el correo.");
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <div class="reenviar">
    <button
      type="button"
      class="btn btn--secondary reenviar__boton"
      :disabled="enviando"
      @click="reenviar"
    >
      {{ enviando ? "Enviando..." : "Reenviar el correo" }}
    </button>
    <p v-if="aviso" role="status" class="reenviar__aviso">{{ aviso }}</p>
    <p v-if="error" role="alert" class="reenviar__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.reenviar {
  margin: 0 0 16px;
}

.reenviar__boton {
  display: block;
  width: 100%;
  text-align: center;
  padding: 14px;
}

.reenviar__aviso {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  color: var(--color-secondary);
  font-size: 0.95rem;
  padding: 12px 14px;
  border-radius: var(--radius-input);
  margin: 12px 0 0;
}

.reenviar__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: 12px 0 0;
}
</style>
