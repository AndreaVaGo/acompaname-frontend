<script setup>
import { ref, watch, onMounted, nextTick } from "vue";
import { RouterLink, useRoute } from "vue-router";
import AuthRepository from "@/repositories/AuthRepository";
import RoleRepository from "../../repositories/RoleRepository";
import { mensajeDeError } from "@/utils/mensajeDeError";
import { validarRegistro, ORDEN_REGISTRO } from "@/utils/validarRegistro";
import {
  erroresDelServidor,
  primerCampoConError,
  hayErrores,
} from "@/utils/erroresDeCampos";
import CampoPassword from "@/components/CampoPassword.vue";
import ReenviarConfirmacion from "@/components/ReenviarConfirmacion.vue";
import PantallaConFoto from "@/components/PantallaConFoto.vue";
import CaptchaTurnstile from "@/components/CaptchaTurnstile.vue";
import { captchaActivo } from "@/utils/captcha";

const route = useRoute();
// Si la dirección trae ?rol=cuidador, ese rol ya viene marcado
const rolInicial = route.query.rol === "cuidador" ? "cuidador" : "familia";

const rolSeleccionado = ref(rolInicial);
const nombre = ref("");
const email = ref("");
const password = ref("");
// Segunda vez que se escribe la contraseña, para evitar errores al teclearla
const passwordRepetida = ref("");
const telefono = ref("");
// Casilla de aceptar los términos y la política de privacidad (nunca marcada de inicio)
const aceptaTerminos = ref(false);
// Aviso general (CAPTCHA, errores del servidor sin campo) y errores de cada campo
const error = ref("");
const errores = ref({});
const MENSAJE_REVISAR = "Revisa los campos marcados en rojo.";
// Id del elemento de cada campo, para llevar el cursor al primero con error
const ID_DE_CAMPO = {
  nombre: "nombre",
  email: "email",
  password: "password",
  passwordRepetida: "password-repetida",
  telefono: "telefono",
  aceptaTerminos: "acepta-terminos",
};
// CAPTCHA: solo se muestra y se exige si hay clave de Turnstile configurada
const conCaptcha = captchaActivo();
const captchaToken = ref("");
const captchaRef = ref(null);

const authRepository = new AuthRepository();
// Cuando el registro va bien, se enseña "Revisa tu correo" en vez del formulario (ACOM-266)
const registrado = ref(false);
const roleRepository = new RoleRepository();
const rolesDisponibles = ref([]);

onMounted(async () => {
  rolesDisponibles.value = await roleRepository.getAll();
});

// Al escribir en un campo se quita su aviso: así no se queda un error viejo mientras se corrige.
// Cuando ya no quedan avisos de campos, también se quita el aviso general
function quitarError(campo) {
  if (!errores.value[campo]) {
    return;
  }
  const resto = { ...errores.value };
  delete resto[campo];
  errores.value = resto;
  if (!hayErrores(resto) && error.value === MENSAJE_REVISAR) {
    error.value = "";
  }
}
watch(nombre, () => quitarError("nombre"));
watch(email, () => quitarError("email"));
watch(password, () => quitarError("password"));
watch(passwordRepetida, () => quitarError("passwordRepetida"));
watch(telefono, () => quitarError("telefono"));
watch(aceptaTerminos, () => quitarError("aceptaTerminos"));

// Atributos de accesibilidad de un campo con error: lo marca como inválido y lo une a su mensaje
function ariaInvalido(campo) {
  return errores.value[campo] ? "true" : undefined;
}

function ariaDescrito(campo) {
  return errores.value[campo] ? "error-" + campo : undefined;
}

async function llevarElCursorAlPrimerError() {
  const campo = primerCampoConError(errores.value, ORDEN_REGISTRO);
  await nextTick();
  if (campo) {
    document.getElementById(ID_DE_CAMPO[campo])?.focus();
  }
}

async function handleSubmit() {
  // Se comprueban los campos antes de llamar al back
  // (el back las vuelve a comprobar: esta comprobación solo ahorra una petición)
  errores.value = validarRegistro({
    nombre: nombre.value,
    email: email.value,
    password: password.value,
    passwordRepetida: passwordRepetida.value,
    telefono: telefono.value,
    aceptaTerminos: aceptaTerminos.value,
  });
  if (hayErrores(errores.value)) {
    error.value = MENSAJE_REVISAR;
    await llevarElCursorAlPrimerError();
    return;
  }
  if (conCaptcha && !captchaToken.value) {
    error.value = "Completa el CAPTCHA para continuar.";
    return;
  }
  error.value = "";

  const datos = {
    nombre: nombre.value,
    email: email.value,
    telefono: telefono.value,
    password: password.value,
    aceptaTerminos: true,
    rolesIds: [
      rolesDisponibles.value.find(
        (r) => r.name === rolSeleccionado.value.toUpperCase(),
      )?.id,
    ],
  };
  // El token solo se envía si el CAPTCHA está activado
  if (conCaptcha) {
    datos.captchaToken = captchaToken.value;
  }

  try {
    await authRepository.register(datos);
    registrado.value = true;
  } catch (err) {
    // El token del CAPTCHA ya se ha usado: se pide uno nuevo
    captchaRef.value?.reiniciar();
    // Si el back dice qué campos fallan, se marcan; si no, un aviso general según el código HTTP
    const delServidor = erroresDelServidor(err);
    const visibles = {};
    for (const campo of ORDEN_REGISTRO) {
      if (delServidor[campo]) {
        visibles[campo] = delServidor[campo];
      }
    }
    errores.value = visibles;
    if (hayErrores(visibles)) {
      error.value = MENSAJE_REVISAR;
      await llevarElCursorAlPrimerError();
      return;
    }
    error.value = mensajeDeError(err, "No se pudo completar el registro.");
  }
}
</script>

<template>
  <PantallaConFoto modo="registro">
    <div class="register">
      <div class="register__wrapper">
        <h1>{{ registrado ? "Revisa tu correo" : "Crear cuenta" }}</h1>
        <div v-if="registrado" class="register__hecho" data-testid="revisa-correo">
          <p class="register__exito" role="status">
            Te hemos enviado un enlace a <strong>{{ email }}</strong>. Púlsalo para confirmar que el
            correo es tuyo; hasta entonces no podrás iniciar sesión.
          </p>
          <p class="register__ayuda">
            Si no lo ves, mira en la carpeta de spam. El enlace caduca en 24 horas.
          </p>
          <ReenviarConfirmacion :email="email" />
          <RouterLink to="/login" class="btn btn--primary register__volver"
            >Ir a iniciar sesión</RouterLink
          >
        </div>
        <div v-else class="register__box">
          <p class="register__demo" role="note" data-testid="aviso-demostracion">
            <strong>Proyecto de demostración.</strong> No introduzcas datos reales: usa datos
            inventados.
          </p>
          <form class="formulario register__form" @submit.prevent="handleSubmit">
          <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>
            <label class="obligatorio" for="nombre">Tu nombre</label>
            <input
              type="text"
              id="nombre"
              aria-required="true"
              placeholder="María López"
              :aria-invalid="ariaInvalido('nombre')"
              :aria-describedby="ariaDescrito('nombre')"
              v-model="nombre"
            />
            <p v-if="errores.nombre" id="error-nombre" class="campo-error">{{ errores.nombre }}</p>

            <label class="obligatorio" for="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              aria-required="true"
              placeholder="nombre@correo.com"
              :aria-invalid="ariaInvalido('email')"
              :aria-describedby="ariaDescrito('email')"
              v-model="email"
            />
            <p v-if="errores.email" id="error-email" class="campo-error">{{ errores.email }}</p>

            <label class="obligatorio" for="password">Contraseña</label>
            <CampoPassword
              id="password"
              placeholder="Mínimo 8 caracteres"
              :invalido="!!errores.password"
              descrito-por="error-password"
              v-model="password"
            />
            <p v-if="errores.password" id="error-password" class="campo-error">{{ errores.password }}</p>
            <p class="register__ayuda">
              Con mayúscula, minúscula, número y un carácter especial.
            </p>

            <label class="obligatorio" for="password-repetida">Repite la contraseña</label>
            <CampoPassword
              id="password-repetida"
              placeholder="••••••••"
              :invalido="!!errores.passwordRepetida"
              descrito-por="error-passwordRepetida"
              v-model="passwordRepetida"
            />
            <p v-if="errores.passwordRepetida" id="error-passwordRepetida" class="campo-error">{{ errores.passwordRepetida }}</p>

            <label class="obligatorio" for="telefono">Teléfono</label>
            <input
              type="tel"
              id="telefono"
              aria-required="true"
              placeholder="600 123 456"
              :aria-invalid="ariaInvalido('telefono')"
              :aria-describedby="ariaDescrito('telefono')"
              v-model="telefono"
            />
            <p v-if="errores.telefono" id="error-telefono" class="campo-error">{{ errores.telefono }}</p>

            <h2 class="titulo-seccion register__titulo-roles">
              ¿Cómo vas a usar Xuntinos?
            </h2>
            <div class="register__roles">
              <button
                type="button"
                class="register__role"
                :class="{
                  'register__role--active': rolSeleccionado === 'familia',
                }"
                @click="rolSeleccionado = 'familia'"
              >
                <span class="register__role-icon">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-accent)"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <span class="register__role-title"
                  >Busco una persona cuidadora</span
                >
                <span class="register__role-desc"
                  >Para mí o para alguien de mi familia</span
                >
              </button>
              <button
                type="button"
                class="register__role"
                :class="{
                  'register__role--active': rolSeleccionado === 'cuidador',
                }"
                @click="rolSeleccionado = 'cuidador'"
              >
                <span class="register__role-icon">
                  <svg
                    width="24"
                    height="24"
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
                <span class="register__role-title">Persona cuidadora</span>
                <span class="register__role-desc">Ofrezco servicios</span>
              </button>
            </div>

            <label class="register__terminos" for="acepta-terminos">
              <input
                type="checkbox"
                id="acepta-terminos"
                aria-required="true"
                :aria-invalid="ariaInvalido('aceptaTerminos')"
                :aria-describedby="ariaDescrito('aceptaTerminos')"
                v-model="aceptaTerminos"
              />
              <span>
                He leído y acepto los
                <RouterLink to="/terminos" target="_blank">términos y condiciones</RouterLink>
                y la
                <RouterLink to="/privacidad" target="_blank">política de privacidad</RouterLink>.
              </span>
            </label>
            <p v-if="errores.aceptaTerminos" id="error-aceptaTerminos" class="campo-error">{{ errores.aceptaTerminos }}</p>

            <CaptchaTurnstile
              v-if="conCaptcha"
              ref="captchaRef"
              v-model="captchaToken"
            />

            <p role="alert" v-if="error" class="register__error">{{ error }}</p>

            <button type="submit" class="btn btn--primary">
              Crear mi cuenta
            </button>
          </form>
        </div>

        <p v-if="!registrado" class="register__switch">
          ¿Ya tienes cuenta? <RouterLink to="/login">Iniciar sesión</RouterLink>
        </p>
      </div>
    </div>
  </PantallaConFoto>
</template>

<style scoped>
.register__exito {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  color: var(--color-secondary);
  font-size: 0.95rem;
  padding: 12px 14px;
  border-radius: var(--radius-input);
  margin: 0 0 16px;
}

.register__volver {
  display: block;
  text-align: center;
  padding: 14px;
  text-decoration: none;
}

.register {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 24px 20px 32px;
}

.register__wrapper {
  max-width: 520px;
  width: 100%;
}

.register h1 {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 2.4rem;
  font-weight: 500;
  line-height: 1.1;
  margin: 0 0 20px;
}
/* Aviso de que la web es una demostración, antes de pedir ningún dato */
.register__demo {
  margin: 0 0 20px;
  padding: 12px 16px;
  background-color: var(--color-secondary-bg);
  border-radius: 12px;
  color: var(--color-text);
  font-size: 0.9rem;
}
/* Formulario limpio, sin tarjeta: campos altos y con borde marcado, como en el prototipo */
.register__form {
  & :deep(input:not([type="checkbox"])) {
    height: 52px;
    box-sizing: border-box;
    border: 2px solid var(--color-border);
    border-radius: 12px;
    padding: 0 14px;
    font-size: 1.05rem;
  }
  & .register__titulo-roles {
    margin-top: 12px;
    font-size: 1rem;
    text-transform: none;
    letter-spacing: normal;
  }
  & .btn {
    min-height: 54px;
    padding: 14px;
    border-radius: 14px;
    font-size: 1.1rem;
    font-weight: bold;
  }
}

/* Texto pequeño bajo la contraseña con los requisitos */
.register__ayuda {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  margin: -8px 0 16px;
}
/* Si el campo tiene un aviso de error, la ayuda baja para no quedar pisada */
.campo-error + .register__ayuda {
  margin-top: 6px;
}

.register__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: 14px 0 16px;
}

/* Casilla de términos y privacidad */
.register__terminos {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-weight: normal;
  font-size: 0.95rem;
  margin: 0 0 16px;
  cursor: pointer;

  & input {
    accent-color: var(--color-accent);
    width: 16px;
    height: 16px;
    padding: 0;
    margin: 3px 0 0;
    flex-shrink: 0;
  }

  & a {
    color: var(--color-accent-dark);
    font-weight: bold;
  }
}

.register__roles {
  display: flex;
  gap: var(--gap-sm);
  margin-bottom: 20px;
}

.register__role {
  flex: 1;
  background-color: var(--color-white);
  border: 2px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  cursor: pointer;
  font-family: inherit;
  font-size: 1rem;
  color: var(--color-text);
  text-align: left;
  position: relative;
}

.register__role--active {
  border-color: var(--color-accent-dark);
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}
.register__role--active .register__role-desc {
  color: var(--color-white);
}

.register__role-icon {
  display: inline-flex;
  margin-bottom: 8px;
}

.register__role-title {
  font-weight: bold;
}

.register__role-desc {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

@media (hover: hover) {
  .register__role:hover {
    border-color: var(--color-accent);
  }

  .register__switch a:hover {
    text-decoration: underline;
  }
}

.register__switch {
  text-align: center;
  margin-top: 20px;
  font-size: 0.95rem;

  & a {
    color: var(--color-accent-dark);
    font-weight: bold;
    text-decoration: none;
  }
}

@media (max-width: 768px) {
  .register {
    padding: 16px 16px 24px;
  }

  .register h1 {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .register__roles {
    flex-direction: column;
  }
}
</style>