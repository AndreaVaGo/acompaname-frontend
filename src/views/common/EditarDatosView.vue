<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { RouterLink } from "vue-router";
import UsuarioRepository from "@/repositories/UsuarioRepository";
import { useAuthStore } from "@/stores/auth";
import { mensajeDeError } from "@/utils/mensajeDeError";
import { validarContacto } from "@/utils/validarRegistro";
import {
  erroresDelServidor,
  primerCampoConError,
  hayErrores,
} from "@/utils/erroresDeCampos";

const nombre = ref("");
const email = ref("");
const telefono = ref("");
const cargando = ref(true);
// Aviso general y errores de cada campo: { campo: "mensaje" }
const error = ref("");
const errores = ref({});
const MENSAJE_REVISAR = "Revisa los campos marcados en rojo.";
const ORDEN_CAMPOS = ["nombre", "email", "telefono"];
const exito = ref("");

const usuarioRepository = new UsuarioRepository();
const authStore = useAuthStore();

// La inicial del nombre, para el círculo de arriba
const inicial = computed(() => {
  if (!nombre.value) {
    return "";
  }
  return nombre.value.charAt(0).toUpperCase();
});

onMounted(async () => {
  try {
    const usuario = await usuarioRepository.getById(authStore.id);
    nombre.value = usuario.nombre;
    email.value = usuario.email;
    telefono.value = usuario.telefono;
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudieron cargar tus datos.");
  } finally {
    cargando.value = false;
  }
});

// Atributos de accesibilidad de un campo con error: lo marca como inválido y lo une a su mensaje
function ariaInvalido(campo) {
  return errores.value[campo] ? "true" : undefined;
}

function ariaDescrito(campo) {
  return errores.value[campo] ? "error-" + campo : undefined;
}

// Los ids de los campos coinciden con su nombre
async function llevarElCursorAlPrimerError() {
  const campo = primerCampoConError(errores.value, ORDEN_CAMPOS);
  await nextTick();
  if (campo) {
    document.getElementById(campo)?.focus();
  }
}

async function handleSubmit() {
  exito.value = "";

  errores.value = validarContacto({
    nombre: nombre.value,
    email: email.value,
    telefono: telefono.value,
  });
  if (hayErrores(errores.value)) {
    error.value = MENSAJE_REVISAR;
    await llevarElCursorAlPrimerError();
    return;
  }
  error.value = "";

  try {
    const usuario = await usuarioRepository.actualizarContacto(
      authStore.id,
      nombre.value.trim(),
      email.value.trim(),
      telefono.value.trim(),
    );
    // Si ha cambiado el email, hay que actualizar la sesión
    if (usuario.email !== authStore.email) {
      authStore.actualizarEmail(usuario.email);
    }
    exito.value = "Datos actualizados correctamente.";
  } catch (err) {
    // Si el back dice qué campos fallan, se marcan; si no, un aviso general según el código HTTP
    const delServidor = erroresDelServidor(err);
    const visibles = {};
    for (const campo of ORDEN_CAMPOS) {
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
    error.value = mensajeDeError(err, "No se pudieron guardar los datos.");
  }
}
</script>

<template>
  <div class="editar-datos pantalla">
    <div class="editar-datos__wrapper">
      <h1>Editar mis datos</h1>
      <p class="editar-datos__subtitle">
        Cambia tu nombre, tu email o tu teléfono.
      </p>

      <div class="editar-datos__box tarjeta-cristal">
        <p v-if="cargando" class="editar-datos__cargando">Cargando...</p>

        <template v-else>
          <div class="editar-datos__cabecera">
            <span class="editar-datos__avatar">{{ inicial }}</span>
            <span class="editar-datos__nombre">{{ nombre }}</span>
          </div>

          <form
            class="formulario editar-datos__form"
            @submit.prevent="handleSubmit"
          >
          <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>
            <h2 class="titulo-seccion" data-icono="📇">Datos de contacto</h2>

            <label class="obligatorio" for="nombre">Nombre</label>
            <input
              type="text"
              id="nombre"
              aria-required="true"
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
              :aria-invalid="ariaInvalido('email')"
              :aria-describedby="ariaDescrito('email')"
              v-model="email"
            />
            <p v-if="errores.email" id="error-email" class="campo-error">{{ errores.email }}</p>

            <label class="obligatorio" for="telefono">Teléfono</label>
            <input
              type="tel"
              id="telefono"
              aria-required="true"
              :aria-invalid="ariaInvalido('telefono')"
              :aria-describedby="ariaDescrito('telefono')"
              v-model="telefono"
            />
            <p v-if="errores.telefono" id="error-telefono" class="campo-error">{{ errores.telefono }}</p>

            <p class="formulario__nota" data-testid="aviso-privacidad">
              Usamos estos datos solo para gestionar tu cuenta. Más información
              en la
              <RouterLink to="/privacidad">política de privacidad</RouterLink>.
            </p>

            <p role="alert" v-if="error" class="editar-datos__error">{{ error }}</p>
            <p v-if="exito" class="editar-datos__exito">{{ exito }}</p>

            <button type="submit" class="btn btn--primary">
              Guardar cambios
            </button>
          </form>
        </template>

        <RouterLink to="/cambiar-password" class="editar-datos__enlace">
          Cambiar contraseña
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.editar-datos {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 24px 20px 32px;
}

.editar-datos__wrapper {
  max-width: 560px;
  width: 100%;
}

.editar-datos h1 {
  font-size: 1.8rem;
  margin: 0 0 6px;
}

.editar-datos__subtitle {
  color: var(--color-text);
  font-size: 1.05rem;
  margin: 0 0 24px;
}

/* El cristal, la sombra y la entrada vienen de la clase global tarjeta-cristal */
.editar-datos__box {
  --borde-tarjeta: var(--color-accent);
  padding: 0;
}

/* Dentro hay un formulario: la tarjeta no se levanta ni brilla al pasar el ratón */
.editar-datos__box:hover {
  transform: none;
  box-shadow: var(--shadow-card);
}

.editar-datos__box::after {
  display: none;
}

.editar-datos__cargando {
  padding: 24px;
}

/* Franja de color con la inicial y el nombre */
.editar-datos__cabecera {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 32px;
  background:
    radial-gradient(circle at 10% 20%, rgba(242, 137, 107, 0.35), transparent 60%),
    radial-gradient(circle at 90% 80%, rgba(46, 125, 91, 0.25), transparent 60%),
    var(--color-accent-bg);
}

.editar-datos__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  font-size: 1.8rem;
  font-weight: bold;
}

.editar-datos__nombre {
  font-size: 1.3rem;
  font-weight: bold;
  overflow-wrap: anywhere;
}

/* Etiquetas, campos y título de sección vienen de base.css (clases "formulario" y "titulo-seccion") */
.editar-datos__form {
  padding: 28px 32px 8px;

  & .titulo-seccion {
    margin-top: 0;
  }

  & .btn {
    padding: 14px;
  }
}

.editar-datos__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
}

.editar-datos__exito {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-secondary);
  color: var(--color-secondary);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
}

.editar-datos__enlace {
  display: block;
  margin: 12px 32px 0;
  padding: 18px 0 24px;
  border-top: 1px solid var(--color-border);
  text-align: center;
  color: var(--color-accent-dark);
  font-weight: 600;
  text-decoration: none;
}

@media (hover: hover) {
  .editar-datos__enlace:hover {
    text-decoration: underline;
  }
}

@media (max-width: 768px) {
  .editar-datos {
    padding: 16px 16px 24px;
  }

  .editar-datos__cabecera {
    padding: 20px;
  }

  .editar-datos__form {
    padding: 24px 20px 8px;
  }

  .editar-datos__enlace {
    margin: 12px 20px 0;
  }
}
</style>