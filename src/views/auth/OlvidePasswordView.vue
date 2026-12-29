<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import AuthRepository from "@/repositories/AuthRepository";
import { mensajeDeError } from "@/utils/mensajeDeError";

const email = ref("");
const error = ref("");
// El texto que contesta el servidor cuando se ha pedido el enlace
const enviado = ref("");

const authRepository = new AuthRepository();

async function handleSubmit() {
  if (!email.value.trim()) {
    error.value = "Escribe el email con el que te registraste.";
    return;
  }
  error.value = "";

  try {
    enviado.value = await authRepository.olvidePassword(email.value.trim());
  } catch (err) {
    // 400: el email no tiene formato de correo
    if (err.status === 400) {
      error.value = "Revisa el email: no parece un correo válido.";
    } else {
      error.value = mensajeDeError(err, "No se pudo enviar el enlace.");
    }
  }
}
</script>

<template>
  <div class="olvide">
    <div class="olvide__wrapper">
      <h1>¿Has olvidado tu contraseña?</h1>
      <p class="olvide__subtitle">
        No pasa nada. Te mandamos un enlace para elegir una nueva.
      </p>

      <div class="olvide__box">
        <!-- Cuando ya se ha pedido el enlace, se enseña el aviso en vez del formulario -->
        <div v-if="enviado" class="olvide__hecho">
          <p class="olvide__exito" role="status">{{ enviado }}</p>
          <p class="olvide__ayuda">
            El enlace dura 60 minutos. Si no lo ves, mira también en la carpeta
            de spam.
          </p>
          <RouterLink to="/login" class="btn btn--primary olvide__volver"
            >Volver a iniciar sesión</RouterLink
          >
        </div>

        <form
          v-else
          class="formulario olvide__form"
          @submit.prevent="handleSubmit"
        >
          <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>
          <h2 class="titulo-seccion">Tu correo</h2>

          <label class="obligatorio" for="email">Email</label>
          <input
            type="email"
            id="email"
              aria-required="true"
            placeholder="tu@correo.com"
            v-model="email"
          />

          <p class="formulario__nota" data-testid="aviso-privacidad">
            Usamos tu email solo para enviarte este enlace. Más información en
            la
            <RouterLink to="/privacidad">política de privacidad</RouterLink>.
          </p>

          <p role="alert" v-if="error" class="olvide__error">{{ error }}</p>

          <button type="submit" class="btn btn--primary">Enviar enlace</button>
        </form>
      </div>

      <p v-if="!enviado" class="olvide__switch">
        ¿Ya te acuerdas?
        <RouterLink to="/login">Iniciar sesión</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.olvide {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 24px 20px 32px;
}

.olvide__wrapper {
  max-width: 480px;
  width: 100%;
}

.olvide h1 {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 2.4rem;
  font-weight: 500;
  line-height: 1.1;
  margin: 0 0 8px;
}

.olvide__subtitle {
  color: var(--color-text);
  font-size: 1.05rem;
  margin: 0 0 24px;
}

/* Formulario limpio, sin tarjeta: campos altos y con borde marcado, como en iniciar sesión */
.olvide__box {
  padding: 0;
}

/* Dentro hay un formulario: la tarjeta no se levanta ni brilla al pasar el ratón */

.olvide__form {
  padding: 0;

  & .titulo-seccion {
    margin-top: 0;
  }

  & .btn {
    min-height: 54px;
    padding: 14px;
    border-radius: 14px;
    font-size: 1.1rem;
    font-weight: bold;
  }
}

.olvide__hecho {
  padding: 0;
}

.olvide__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
}

.olvide__exito {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  color: var(--color-secondary);
  font-size: 0.95rem;
  padding: 12px 14px;
  border-radius: var(--radius-input);
  margin: 0 0 16px;
}

.olvide__ayuda {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  margin: 0 0 20px;
}

.olvide__volver {
  display: block;
  text-align: center;
  padding: 14px;
  text-decoration: none;
}

.olvide__switch {
  text-align: center;
  margin-top: 20px;
  font-size: 0.95rem;

  & a {
    color: var(--color-accent-dark);
    font-weight: bold;
    text-decoration: none;
  }
}

@media (hover: hover) {
  .olvide__switch a:hover {
    text-decoration: underline;
  }
}

@media (max-width: 768px) {
  .olvide {
    padding: 16px 16px 24px;
  }

}
</style>
