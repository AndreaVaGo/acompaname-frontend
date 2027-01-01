<script setup>
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import AuthRepository from "@/repositories/AuthRepository";
import { useAuthStore } from "@/stores/auth";
import { mensajeDeError } from "@/utils/mensajeDeError";
import CampoPassword from "@/components/CampoPassword.vue";
import ReenviarConfirmacion from "@/components/ReenviarConfirmacion.vue";
import PantallaConFoto from "@/components/PantallaConFoto.vue";
import CaptchaTurnstile from "@/components/CaptchaTurnstile.vue";
import CodigoDosPasos from "@/components/CodigoDosPasos.vue";
import { captchaActivo } from "@/utils/captcha";
import { demoActiva, TIPOS_DEMO } from "@/utils/demo";

const email = ref("");
const password = ref("");
const error = ref("");
// true cuando la contraseña es correcta pero el correo aún no se ha confirmado (ACOM-266):
// entonces se enseña el botón para reenviar el correo
const sinConfirmar = ref(false);
// CAPTCHA: solo se muestra y se exige si hay clave de Turnstile configurada
const conCaptcha = captchaActivo();
const captchaToken = ref("");
const captchaRef = ref(null);
// Si la cuenta tiene el segundo paso activado, aquí se guarda el desafío que da el servidor
// y se enseña la pantalla del código en vez del formulario
const desafio = ref("");
// Demostración: los botones solo se enseñan si la web está configurada con la demo activa
const conDemo = demoActiva();
const entrandoEnDemo = ref(false);

const authRepository = new AuthRepository();
const authStore = useAuthStore();
const router = useRouter();

// Guarda la sesión y lleva a la persona a su pantalla
function terminarLogin(data, cuentaDemo = false) {
  authStore.login(data.id, data.username, data.token, data.roles, cuentaDemo);
  // El administrador entra directamente en su panel
  if (data.roles === "ADMIN") {
    router.push("/admin");
  } else {
    router.push("/");
  }
}

// Segundo paso: se comprueba el código que llegó por correo
async function verificarCodigo(codigo) {
  error.value = "";
  try {
    const data = await authRepository.verificarCodigo(desafio.value, codigo);
    terminarLogin(data);
  } catch (err) {
    // 400: el código es incorrecto, ha caducado o se han gastado los intentos
    if (err.status === 400) {
      error.value =
        "El código no es correcto o ha caducado. Si has fallado varias veces, vuelve atrás e inicia sesión otra vez.";
    } else {
      error.value = mensajeDeError(err, "No se pudo comprobar el código.");
    }
  }
}

// Entra a la demostración como familia o como persona cuidadora, sin escribir ninguna contraseña
async function entrarEnDemo(tipo) {
  error.value = "";
  entrandoEnDemo.value = true;
  try {
    const data = await authRepository.iniciarSesionDemo(tipo);
    terminarLogin(data, true);
  } catch (err) {
    // 404: la demostración está apagada en el servidor
    if (err.status === 404) {
      error.value = "La demostración no está disponible ahora mismo.";
    } else {
      error.value = mensajeDeError(err, "No se pudo entrar a la demostración.");
    }
  } finally {
    entrandoEnDemo.value = false;
  }
}

// Vuelve al formulario. El CAPTCHA ya se gastó, así que hay que resolverlo otra vez
function volverAlLogin() {
  desafio.value = "";
  error.value = "";
  password.value = "";
  captchaToken.value = "";
}

async function handleSubmit() {
  if (!email.value || !password.value) {
    error.value = "Por favor, rellena todos los campos.";
    return;
  }
  if (conCaptcha && !captchaToken.value) {
    error.value = "Completa el CAPTCHA para continuar.";
    return;
  }
  error.value = "";
  sinConfirmar.value = false;

  try {
    const data = conCaptcha
      ? await authRepository.login(email.value, password.value, captchaToken.value)
      : await authRepository.login(email.value, password.value);
    // Con el segundo paso activado todavía no hay token: falta escribir el código del correo
    if (data.requiereCodigo) {
      desafio.value = data.desafio;
      return;
    }
    terminarLogin(data);
  } catch (err) {
    // El token del CAPTCHA ya se ha usado: se pide uno nuevo
    captchaRef.value?.reiniciar();
    // 401: el servidor no reconoce el email o la contraseña, o la cuenta está bloqueada
    if (err.status === 401) {
      error.value = "Email o contraseña incorrectos, o tu cuenta está bloqueada.";
    } else if (err.status === 403 && err.detalle === "EMAIL_NO_VERIFICADO") {
      // La contraseña es correcta, pero falta pulsar el enlace del correo
      sinConfirmar.value = true;
      error.value =
        "Todavía no has confirmado tu correo. Mira tu bandeja de entrada (y el spam) o pide otro enlace.";
    } else {
      error.value = mensajeDeError(err, "No se pudo iniciar sesión.");
    }
  }
}
</script>

<template>
  <PantallaConFoto modo="login">
    <div class="login">
      <div class="login__wrapper">
        <h1>{{ desafio ? "Un paso más" : "Iniciar sesión" }}</h1>
        <p v-if="desafio" class="login__aviso">Escribe el código que te hemos mandado.</p>
        <!-- El formulario y la pantalla del código se cambian con un deslizamiento -->
        <Transition name="paso" mode="out-in">
          <CodigoDosPasos
            v-if="desafio"
            key="codigo"
            class="login__form"
            :correo="email"
            :error="error"
            @verificar="verificarCodigo"
            @volver="volverAlLogin"
          />
          <form
            v-else
            key="datos"
            class="formulario login__form"
            @submit.prevent="handleSubmit"
          >
            <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>
            <label class="obligatorio" for="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              aria-required="true"
              autocomplete="email"
              placeholder="tu@correo.com"
              v-model="email"
            />
            <label class="obligatorio" for="password">Contraseña</label>
            <CampoPassword
              id="password"
              placeholder="••••••"
              v-model="password"
            />
            <p class="login__olvide">
              <RouterLink to="/olvide-password">¿Has olvidado tu contraseña?</RouterLink>
            </p>
            <CaptchaTurnstile
              v-if="conCaptcha"
              ref="captchaRef"
              v-model="captchaToken"
            />
            <p role="alert" v-if="error" class="login__error">{{ error }}</p>
            <ReenviarConfirmacion v-if="sinConfirmar" :email="email" />
            <button type="submit" class="btn btn--primary">Entrar</button>
          </form>
        </Transition>
        <section
          v-if="conDemo && !desafio"
          class="login__demo"
          aria-labelledby="login-demo-titulo"
          data-testid="login-demo"
        >
          <h2 id="login-demo-titulo" class="login__demo-titulo">¿Solo quieres echar un vistazo?</h2>
          <p class="login__demo-texto">
            Entra con una cuenta de demostración, sin registrarte. Es una cuenta compartida que se
            reinicia cada noche: no escribas datos personales reales.
          </p>
          <div class="login__demo-botones">
            <button
              type="button"
              class="btn btn--secondary"
              data-testid="demo-familia"
              :disabled="entrandoEnDemo"
              @click="entrarEnDemo(TIPOS_DEMO.FAMILIA)"
            >
              Probar como familia
            </button>
            <button
              type="button"
              class="btn btn--secondary"
              data-testid="demo-cuidador"
              :disabled="entrandoEnDemo"
              @click="entrarEnDemo(TIPOS_DEMO.CUIDADOR)"
            >
              Probar como persona cuidadora
            </button>
          </div>
        </section>

        <p class="login__switch">
          ¿Todavía no tienes cuenta?
          <RouterLink to="/registro">Registrarme</RouterLink>
        </p>
      </div>
    </div>
  </PantallaConFoto>
</template>

<style scoped>
.login {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 24px 20px 32px;
}

.login__wrapper {
  max-width: 480px;
  width: 100%;
}

.login h1 {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 2.4rem;
  font-weight: 500;
  line-height: 1.1;
  margin: 0 0 20px;
}
.login__aviso {
  font-weight: bold;
  margin: -8px 0 16px;
}
/* Formulario limpio, sin tarjeta: campos altos y con borde marcado, como en el prototipo */
.login__form {
  & :deep(input:not([type="checkbox"])) {
    height: 52px;
    box-sizing: border-box;
    border: 2px solid var(--color-border);
    border-radius: 12px;
    padding: 0 14px;
    font-size: 1.05rem;
  }
  & .btn {
    min-height: 54px;
    padding: 14px;
    border-radius: 14px;
    font-size: 1.1rem;
    font-weight: bold;
  }
}
.login__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.95rem;
  font-weight: bold;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
}

/* Cambio entre el formulario y la pantalla del código: sale hacia un lado y entra desde el otro */
.paso-enter-active,
.paso-leave-active {
  transition:
    opacity var(--dur-med) var(--ease-out),
    translate var(--dur-med) var(--ease-out);
}

.paso-enter-from {
  opacity: 0;
  translate: 24px 0;
}

.paso-leave-to {
  opacity: 0;
  translate: -24px 0;
}

/* Enlace pequeño bajo la contraseña */
.login__olvide {
  margin: -8px 0 16px;
  font-size: 0.9rem;
  text-align: right;

  & a {
    color: var(--color-accent-dark);
    text-decoration: none;
  }
}

@media (hover: hover) {
  .login__olvide a:hover {
    text-decoration: underline;
  }
}

.login__demo {
  margin-top: 20px;
  padding: 20px 24px;
  text-align: center;
  background-color: var(--color-secondary-bg);
  border-radius: 16px;
}

.login__demo-titulo {
  font-size: 1.1rem;
  margin: 0 0 6px;
}

.login__demo-texto {
  font-size: 0.9rem;
  margin: 0 0 14px;
}

.login__demo-botones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.login__demo-botones .btn {
  flex: 1 1 200px;
}

.login__switch {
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
  .login__switch a:hover {
    text-decoration: underline;
  }
}

@media (max-width: 768px) {
  .login {
    padding: 16px 16px 24px;
  }

  .login h1 {
    font-size: 2rem;
  }
}
</style>