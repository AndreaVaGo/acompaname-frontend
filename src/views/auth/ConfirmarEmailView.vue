<script setup>
import { ref, onMounted } from "vue";
import { RouterLink, useRoute } from "vue-router";
import AuthRepository from "@/repositories/AuthRepository";
import { mensajeDeError } from "@/utils/mensajeDeError";

const route = useRoute();

// El token viene en el enlace del correo: /confirmar-email?token=...
const token = typeof route.query.token === "string" ? route.query.token : "";

// "cargando" mientras se comprueba, después "hecho" o "error"
const estado = ref(token ? "cargando" : "error");
const mensajeError = ref(
  token ? "" : "Este enlace no está completo. Pide uno nuevo desde el login.",
);

const authRepository = new AuthRepository();

onMounted(async () => {
  if (!token) {
    return;
  }
  try {
    await authRepository.confirmarEmail(token);
    estado.value = "hecho";
  } catch (err) {
    // 400: el servidor explica que el enlace no es válido, ya se usó o ha caducado
    if (err.status === 400 && err.detalle) {
      mensajeError.value = err.detalle;
    } else {
      mensajeError.value = mensajeDeError(err, "No se pudo confirmar el correo.");
    }
    estado.value = "error";
  }
});
</script>

<template>
  <div class="confirmar">
    <div class="confirmar__wrapper">
      <h1>Confirmar tu correo</h1>

      <p v-if="estado === 'cargando'" role="status" class="confirmar__cargando">
        Estamos comprobando el enlace...
      </p>

      <div v-else-if="estado === 'hecho'">
        <p role="status" class="confirmar__exito">
          Correo confirmado. Ya puedes iniciar sesión.
        </p>
        <RouterLink to="/login" class="btn btn--primary confirmar__volver"
          >Iniciar sesión</RouterLink
        >
      </div>

      <div v-else>
        <p role="alert" class="confirmar__error">{{ mensajeError }}</p>
        <p class="confirmar__ayuda">
          Inicia sesión con tu correo y tu contraseña y te ofreceremos un enlace nuevo.
        </p>
        <RouterLink to="/login" class="btn btn--primary confirmar__volver"
          >Ir a iniciar sesión</RouterLink
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.confirmar {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 24px 20px 32px;
}

.confirmar__wrapper {
  max-width: 480px;
  width: 100%;
}

.confirmar h1 {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 2.4rem;
  font-weight: 500;
  line-height: 1.1;
  margin: 0 0 24px;
}

.confirmar__cargando {
  font-size: 1.05rem;
  margin: 0;
}

.confirmar__ayuda {
  color: var(--color-text-muted);
  font-size: 0.95rem;
  margin: 0 0 16px;
}

.confirmar__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: 0 0 16px;
}

.confirmar__exito {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  color: var(--color-secondary);
  font-size: 0.95rem;
  padding: 12px 14px;
  border-radius: var(--radius-input);
  margin: 0 0 16px;
}

.confirmar__volver {
  display: block;
  text-align: center;
  padding: 14px;
  text-decoration: none;
}

@media (max-width: 768px) {
  .confirmar {
    padding: 16px 16px 24px;
  }
}
</style>
