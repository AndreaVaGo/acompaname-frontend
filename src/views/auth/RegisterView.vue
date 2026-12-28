<script setup>
import { ref, onMounted, nextTick } from "vue";
import { RouterLink, useRouter, useRoute } from "vue-router";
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
const router = useRouter();
const roleRepository = new RoleRepository();
const rolesDisponibles = ref([]);

onMounted(async () => {
  rolesDisponibles.value = await roleRepository.getAll();
});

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
    router.push("/login");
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
        <h1>Crear cuenta</h1>
        <p class="register__subtitle">
          Solo necesitamos cuatro datos para empezar.
        </p>

        <div class="register__box tarjeta-cristal">
          <div class="register__cabecera">
            <span class="register__icono">🌱</span>
            <span class="register__aviso"> Crea tu cuenta en un minuto. </span>
          </div>

          <p class="register__demo" role="note" data-testid="aviso-demostracion">
            <strong>Proyecto de demostración.</strong> No introduzcas datos reales: usa datos
            inventados.
          </p>

          <form class="formulario register__form" @submit.prevent="handleSubmit">
          <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>
            <h2 class="titulo-seccion" data-icono="👤">Tus datos</h2>

            <label class="obligatorio" for="nombre">Nombre completo</label>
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

            <label class="obligatorio" for="email">Email</label>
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

            <h2 class="titulo-seccion" data-icono="🧭">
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

        <p class="register__switch">
          ¿Ya tienes cuenta? <RouterLink to="/login">Iniciar sesión</RouterLink>
        </p>
      </div>
    </div>
  </PantallaConFoto>
</template>

<style scoped>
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
  font-size: 1.8rem;
  margin: 0 0 6px;
}

.register__subtitle {
  color: var(--color-text);
  font-size: 1.05rem;
  margin: 0 0 24px;
}

/* El cristal, la sombra y la entrada vienen de la clase global tarjeta-cristal */
.register__box {
  --borde-tarjeta: var(--color-accent);
  padding: 0;
}

/* Dentro hay un formulario: la tarjeta no se levanta ni brilla al pasar el ratón */
.register__box:hover {
  transform: none;
  box-shadow: var(--shadow-card);
}

.register__box::after {
  display: none;
}

/* Franja de color con un icono y un aviso corto */
.register__cabecera {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 32px;
  background:
    radial-gradient(circle at 10% 20%, rgba(227, 169, 47, 0.35), transparent 60%),
    radial-gradient(circle at 90% 80%, rgba(46, 125, 91, 0.25), transparent 60%),
    var(--color-accent-bg);
}

.register__icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--color-white);
  font-size: 1.8rem;
}

.register__aviso {
  font-weight: bold;
}

/* Aviso de que la web es una demostración, justo antes de pedir ningún dato */
.register__demo {
  margin: 0;
  padding: 12px 32px;
  background-color: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
  font-size: 0.9rem;
}

/* Etiquetas, campos y títulos de sección vienen de base.css (clases "formulario" y "titulo-seccion") */
.register__form {
  padding: 28px 32px 32px;

  & .titulo-seccion {
    margin-top: 0;
  }

  & .titulo-seccion:nth-of-type(2) {
    margin-top: 12px;
  }

  & .btn {
    padding: 14px;
  }
}

/* Texto pequeño bajo la contraseña con los requisitos */
.register__ayuda {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  margin: -8px 0 16px;
}

.register__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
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
  border-color: var(--color-accent);
  background-color: var(--color-accent-bg);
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

  .register__cabecera {
    padding: 20px;
  }

  .register__demo {
    padding: 12px 20px;
  }

  .register__form {
    padding: 24px 20px 28px;
  }
}

@media (max-width: 480px) {
  .register__roles {
    flex-direction: column;
  }
}
</style>