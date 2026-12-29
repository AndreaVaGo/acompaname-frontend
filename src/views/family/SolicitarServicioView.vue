<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { RouterLink } from "vue-router";
import SolicitudRepository from "@/repositories/SolicitudRepository";
import CuidadorRepository from "@/repositories/CuidadorRepository";
import SelectorGrupos from "@/components/SelectorGrupos.vue";
import { TAREAS } from "@/utils/catalogoTareas";
import { HOSPITALES } from "@/utils/catalogoHospitales";
import { gruposActivos, buscarGrupo } from "@/utils/catalogoGrupos";
import { PAGOS_ACTIVOS, PEDIR_NOMBRE_PERSONA, nombreGenerico } from "@/utils/funcionesBeta";
import {
  validarSolicitud,
  ordenDeCampos,
  campoDeSolicitud,
  fechaDeHoy,
} from "@/utils/validarSolicitud";
import {
  erroresDelServidor,
  primerCampoConError,
  hayErrores,
} from "@/utils/erroresDeCampos";
import { useAuthStore } from "@/stores/auth";
import { mensajeDeError } from "@/utils/mensajeDeError";
import { formatearEuros } from "@/utils/formatearEuros";
import { horasDeCuidado, estimarImporte } from "@/utils/estimacionImporte";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const solicitudRepository = new SolicitudRepository();
const cuidadorRepository = new CuidadorRepository();

const cuidadorId = route.params.id;
const cuidadorNombre = ref("");
// Tarifa por hora de la persona cuidadora, para calcular el precio estimado
const tarifaHora = ref(0);
// Recargo por persona extra de esta persona cuidadora, en porcentaje (null = el de por defecto)
const recargoPersonaExtra = ref(null);

// Código del grupo de edad de la persona cuidada (es lo primero que se elige)
const grupoEdad = ref("");
const tipoCuidado = ref("");
const direccion = ref("");
const hospital = ref("");
const ubicacionHospital = ref("");
const fechaInicio = ref("");
const fechaFin = ref("");
// Horas en formato HH:mm. La de inicio cuenta el primer día y la de fin el último
const horaInicio = ref("");
const horaFin = ref("");
// Personas que van a recibir el cuidado: como mínimo una y como máximo cinco
const MAX_PERSONAS = 5;
const personas = ref([{ nombre: "", edad: "" }]);
const necesidades = ref([]);
// Casilla de consentimiento explícito para tratar los datos de la persona cuidada (nunca marcada de inicio)
const consentimiento = ref(false);
// Aviso general (arriba del botón) y errores de cada campo: { campo: "mensaje" }
const error = ref("");
const errores = ref({});
// Fecha de hoy, para que no se pueda elegir una fecha pasada
const hoy = fechaDeHoy();
const MENSAJE_REVISAR = "Revisa los campos marcados en rojo.";

// Los tres pasos del formulario, como en el prototipo
const NOMBRES_PASOS = ["Para quién", "Dónde y cuándo", "Persona cuidada", "Revisar"];
const paso = ref(1);

// En qué paso está cada campo (para saber a cuál volver si algo falla)
function pasoDelCampo(campo) {
  if (campo === "grupoEdad" || campo === "tipoCuidado") {
    return 1;
  }
  if (campo.startsWith("personas.")) {
    return 3;
  }
  if (campo === "consentimiento") {
    return 4;
  }
  return 2;
}

// El primer nombre de la persona cuidadora, para «Pedir a María»
const primerNombre = computed(() => cuidadorNombre.value.trim().split(" ")[0]);

// El resumen del último paso
const resumenPara = computed(() => {
  const nombreGrupo = grupo.value ? grupo.value.nombre : "";
  return personas.value.length > 1 ? nombreGrupo + " y " + (personas.value.length - 1) + " más" : nombreGrupo;
});
const resumenDonde = computed(() => {
  const tipo = tipoCuidado.value === "hospitalario" ? "Hospitalario" : tipoCuidado.value === "domicilio" ? "A domicilio" : "";
  const lugar = direccionCompleta().replace(/^, /, "").replace(/, $/, "");
  return [tipo, lugar].filter((trozo) => trozo !== "").join(" · ");
});
const resumenCuando = computed(() => {
  const dias = fechaFin.value && fechaFin.value !== fechaInicio.value ? fechaInicio.value + " → " + fechaFin.value : fechaInicio.value;
  const horas = horaInicio.value && horaFin.value ? horaInicio.value + " a " + horaFin.value : "";
  return [dias, horas].filter((trozo) => trozo !== "").join(" · ");
});

// Precio estimado: horas x tarifa, con recargo por cada persona extra.
// Es null mientras falten datos (fechas, horas o tarifa)
const estimacion = computed(() => {
  const horas = horasDeCuidado(
    fechaInicio.value,
    horaInicio.value,
    fechaFin.value,
    horaFin.value,
  );
  return estimarImporte(
    tarifaHora.value,
    horas,
    personas.value.length,
    recargoPersonaExtra.value,
  );
});

// El grupo elegido trae los textos de ejemplo y los límites de edad (todo está en catalogoGrupos)
const grupo = computed(() => buscarGrupo(grupoEdad.value));

onMounted(async () => {
  try {
    const cuidador = await cuidadorRepository.getById(cuidadorId);
    cuidadorNombre.value = cuidador.usuarioNombre;
    tarifaHora.value = cuidador.tarifaHora;
    recargoPersonaExtra.value = cuidador.recargoPersonaExtra ?? null;
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudo cargar a la persona cuidadora.");
  }
});

// Para un hospital se guarda "Hospital, planta/área/habitación" en un solo texto
function direccionCompleta() {
  if (tipoCuidado.value === "hospitalario") {
    return hospital.value.trim() + ", " + ubicacionHospital.value.trim();
  }
  return direccion.value.trim();
}

// Código del grupo de edad de una persona. La primera usa el que se elige arriba;
// las demás tienen el suyo, así se puede pedir "tres niños y un abuelo" en la misma solicitud
function codigoDeGrupo(indice) {
  if (indice === 0) {
    return grupoEdad.value;
  }
  return personas.value[indice].grupoEdad;
}

// Datos del grupo de una persona (límites de edad y textos de ejemplo)
function grupoDePersona(indice) {
  return buscarGrupo(codigoDeGrupo(indice)) || grupo.value;
}

// Cambia el grupo de una persona. El de la primera es el mismo que se elige arriba,
// así que los dos selectores siempre enseñan lo mismo
function cambiarGrupo(indice, codigo) {
  if (indice === 0) {
    grupoEdad.value = codigo;
  } else {
    personas.value[indice].grupoEdad = codigo;
  }
}

function anadirPersona() {
  if (personas.value.length < MAX_PERSONAS) {
    // La persona nueva empieza con el mismo grupo que la primera, y se puede cambiar
    personas.value.push({ nombre: "", edad: "", grupoEdad: grupoEdad.value });
  }
}

// La primera persona no se puede quitar: siempre hay al menos una
function quitarPersona(indice) {
  if (indice > 0) {
    personas.value.splice(indice, 1);
  }
}

// Clave del error de un campo de una persona, por ejemplo "personas.0.nombre"
function clave(indice, campo) {
  return `personas.${indice}.${campo}`;
}

// Atributos de accesibilidad de un campo con error: lo marca como inválido y lo une a su mensaje
function ariaInvalido(campo) {
  return errores.value[campo] ? "true" : undefined;
}

function ariaDescrito(campo) {
  return errores.value[campo] ? "error-" + campo : undefined;
}

// El nombre de la persona: el que se escribe o, en la beta (no se pregunta), un texto fijo
function nombreDePersona(indice) {
  if (PEDIR_NOMBRE_PERSONA) {
    return personas.value[indice].nombre;
  }
  return nombreGenerico(indice, personas.value.length);
}

// Los datos que se mencionan en el texto del consentimiento
const DATOS_CONSENTIDOS = PEDIR_NOMBRE_PERSONA
  ? "nombre de pila, edad, dirección o lugar del cuidado y ayuda que necesita"
  : "edad, dirección o lugar del cuidado y ayuda que necesita";

// Los datos del formulario tal como los pide validarSolicitud
function datosDelFormulario() {
  const lista = [];
  for (let i = 0; i < personas.value.length; i++) {
    lista.push({
      nombre: nombreDePersona(i),
      edad: personas.value[i].edad,
      grupoEdad: codigoDeGrupo(i),
    });
  }
  return {
    grupoEdad: grupoEdad.value,
    tipoCuidado: tipoCuidado.value,
    hospital: hospital.value,
    ubicacionHospital: ubicacionHospital.value,
    direccion: direccion.value,
    fechaInicio: fechaInicio.value,
    fechaFin: fechaFin.value,
    horaInicio: horaInicio.value,
    horaFin: horaFin.value,
    personas: lista,
    consentimiento: consentimiento.value,
  };
}

// Id del elemento de cada campo, para llevar el cursor al primero con error
function idDelCampo(campo) {
  const fijos = {
    hospital: "hospital",
    ubicacionHospital: "ubicacion",
    direccion: "direccion",
    fechaInicio: "fecha",
    fechaFin: "fecha-fin",
    horaInicio: "hora-inicio",
    horaFin: "hora-fin",
    consentimiento: "consentimiento",
  };
  if (fijos[campo]) {
    return fijos[campo];
  }
  // Campos de una persona: "personas.1.edad" -> "edad-2" (la primera no lleva número)
  const partes = campo.split(".");
  if (partes[0] !== "personas") {
    return "";
  }
  const numero = Number(partes[1]) + 1;
  const sufijo = numero === 1 ? "" : "-" + numero;
  if (partes[2] === "nombre") {
    return "paciente" + sufijo;
  }
  if (partes[2] === "edad") {
    return "edad" + sufijo;
  }
  return "grupo-" + numero;
}

async function llevarElCursorAlPrimerError() {
  const campo = primerCampoConError(errores.value, ordenDeCampos(personas.value.length));
  await nextTick();
  let elemento = null;
  if (campo === "grupoEdad") {
    elemento = document.querySelector('input[name="grupo-solicitud"]');
  } else if (campo === "tipoCuidado") {
    elemento = document.querySelector(".solicitar__opcion");
  } else if (campo) {
    elemento = document.getElementById(idDelCampo(campo));
  }
  if (elemento) {
    elemento.focus();
  }
}

// Los errores del servidor se muestran bajo los campos que existen en pantalla.
// El back habla de "direccion" aunque un hospital se escriba en dos campos
function erroresDelServidorParaLaPantalla(err) {
  const delServidor = erroresDelServidor(err, campoDeSolicitud);
  if (delServidor.direccion && tipoCuidado.value === "hospitalario") {
    delServidor.hospital = delServidor.direccion;
    delete delServidor.direccion;
  }
  const visibles = {};
  for (const campo of ordenDeCampos(personas.value.length)) {
    if (delServidor[campo]) {
      visibles[campo] = delServidor[campo];
    }
  }
  return visibles;
}

// Lista que se envía al back, con la edad como número
function personasParaEnviar() {
  const lista = [];
  for (const persona of personas.value) {
    lista.push({
      nombre: nombreDePersona(lista.length).trim(),
      edad: Number(persona.edad),
      grupoEdad: codigoDeGrupo(lista.length),
    });
  }
  return lista;
}

// Lleva a un paso y pone el foco en él, para que quien usa lector de pantalla sepa dónde está
async function irAlPaso(numero) {
  paso.value = numero;
  await nextTick();
  const elemento = document.getElementById("solicitar-paso-" + numero);
  if (elemento) {
    elemento.focus();
  }
}

// Atrás: vuelve al paso anterior sin comprobar nada
function pasoAnterior() {
  error.value = "";
  errores.value = {};
  irAlPaso(Math.max(1, paso.value - 1));
}

// Siguiente: solo deja pasar si los campos de este paso están bien
async function pasoSiguiente() {
  const todos = validarSolicitud(datosDelFormulario());
  const delPaso = {};
  for (const campo of Object.keys(todos)) {
    if (pasoDelCampo(campo) === paso.value) {
      delPaso[campo] = todos[campo];
    }
  }
  errores.value = delPaso;
  if (hayErrores(delPaso)) {
    error.value = MENSAJE_REVISAR;
    await llevarElCursorAlPrimerError();
    return;
  }
  error.value = "";
  await irAlPaso(Math.min(4, paso.value + 1));
}

async function enviarSolicitud() {
  errores.value = validarSolicitud(datosDelFormulario());
  if (hayErrores(errores.value)) {
    error.value = MENSAJE_REVISAR;
    // Si el primer fallo está en otro paso, se vuelve a ese paso
    const primero = primerCampoConError(errores.value, ordenDeCampos(personas.value.length));
    if (primero) {
      paso.value = pasoDelCampo(primero);
    }
    await llevarElCursorAlPrimerError();
    return;
  }
  error.value = "";

  try {
    const solicitudCreada = await solicitudRepository.create({
      tipoCuidado: tipoCuidado.value,
      direccion: direccionCompleta(),
      personas: personasParaEnviar(),
      grupoEdad: grupoEdad.value,
      fechaCuidado: fechaInicio.value,
      fechaFin: fechaFin.value || null,
      horaInicio: horaInicio.value,
      horaFin: horaFin.value,
      familiaId: authStore.id,
      cuidadorId: Number(cuidadorId),
      necesidades: necesidades.value,
      consentimiento: consentimiento.value,
    });
    router.push({ name: "confirmacion", query: { id: solicitudCreada.id } });
  } catch (err) {
    // Si el back dice qué campos fallan, se marcan; si no, un aviso general según el código HTTP
    errores.value = erroresDelServidorParaLaPantalla(err);
    if (hayErrores(errores.value)) {
      error.value = MENSAJE_REVISAR;
      const primero = primerCampoConError(errores.value, ordenDeCampos(personas.value.length));
      if (primero) {
        paso.value = pasoDelCampo(primero);
      }
      await llevarElCursorAlPrimerError();
      return;
    }
    error.value = mensajeDeError(err, "No se pudo enviar la solicitud.");
  }
}
</script>

<template>
  <div class="solicitar">
    <RouterLink :to="`/cuidador/${route.params.id}`" class="solicitar__back"
      >← Volver al perfil de {{ primerNombre }}</RouterLink
    >
    <h1>Pedir a {{ primerNombre }}</h1>
    <p class="solicitar__subtitle">
      Cuatro pasos cortos.{{ PEDIR_NOMBRE_PERSONA ? "" : " No hace falta el nombre de la persona cuidada." }}
    </p>

    <ol class="solicitar__progreso" aria-label="Progreso">
      <li
        v-for="(nombre, indice) in NOMBRES_PASOS"
        :key="nombre"
        :aria-current="paso === indice + 1 ? 'step' : undefined"
        class="solicitar__progreso-paso"
        :class="{ 'solicitar__progreso-paso--actual': paso === indice + 1 }"
      >
        <span class="solicitar__progreso-numero" aria-hidden="true">{{ paso > indice + 1 ? "✓" : indice + 1 }}</span>
        <span>{{ nombre }}</span>
      </li>
    </ol>

    <div class="solicitar__box">
      <form class="formulario solicitar__form" @submit.prevent="enviarSolicitud">
        <p class="formulario__nota">Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.</p>

        <div v-show="paso === 1" id="solicitar-paso-1" tabindex="-1" class="solicitar__paso">
            <h2 class="titulo-seccion obligatorio">¿Quién necesita compañía?</h2>
            <div class="solicitar__grupos">
              <SelectorGrupos
                v-model="grupoEdad"
                ocultar-legend
                legend="Grupo de edad de la persona cuidada"
                name="grupo-solicitud"
              />
            </div>
            <p v-if="errores.grupoEdad" id="error-grupoEdad" class="campo-error">{{ errores.grupoEdad }}</p>

            <h2 class="titulo-seccion obligatorio">¿Dónde sería?</h2>
            <div class="solicitar__opciones">
              <button
                type="button"
                class="solicitar__opcion"
                :class="{
                  'solicitar__opcion--active': tipoCuidado === 'hospitalario',
                }"
                @click="tipoCuidado = 'hospitalario'"
              >
                En el hospital
              </button>
              <button
                type="button"
                class="solicitar__opcion"
                :class="{
                  'solicitar__opcion--active': tipoCuidado === 'domicilio',
                }"
                @click="tipoCuidado = 'domicilio'"
              >
                En casa
              </button>
            </div>
            <p v-if="errores.tipoCuidado" id="error-tipoCuidado" class="campo-error">{{ errores.tipoCuidado }}</p>

        </div>

        <div v-show="paso === 2" id="solicitar-paso-2" tabindex="-1" class="solicitar__paso">
            <h2 class="titulo-seccion">Dónde y cuándo</h2>

            <template v-if="tipoCuidado === 'hospitalario'">
              <label class="obligatorio" for="hospital">Hospital</label>
              <input
                type="text"
                id="hospital"
                list="lista-hospitales"
                autocomplete="off"
                  aria-required="true"
                :aria-invalid="ariaInvalido('hospital')" :aria-describedby="ariaDescrito('hospital')"
                v-model="hospital"
                maxlength="100"
                placeholder="Hospital de Cabueñes"
              />
              <!-- Sugerencias mientras se escribe; también se puede escribir un hospital que no salga -->
              <datalist id="lista-hospitales">
                <option
                  v-for="centro in HOSPITALES"
                  :key="centro.nombre + centro.municipio"
                  :value="centro.nombre"
                  :label="centro.municipio + ' (' + centro.provincia + ')'"
                ></option>
              </datalist>
              <p v-if="errores.hospital" id="error-hospital" class="campo-error">{{ errores.hospital }}</p>

              <label class="obligatorio" for="ubicacion">Planta y habitación</label>
              <input
                type="text"
                id="ubicacion"
                  aria-required="true"
                :aria-invalid="ariaInvalido('ubicacionHospital')" :aria-describedby="ariaDescrito('ubicacionHospital')"
                v-model="ubicacionHospital"
                maxlength="90"
                placeholder="Planta 2, habitación 214"
              />
              <p v-if="errores.ubicacionHospital" id="error-ubicacionHospital" class="campo-error">{{ errores.ubicacionHospital }}</p>
            </template>

            <template v-if="tipoCuidado === 'domicilio'">
              <label class="obligatorio" for="direccion">Dirección del domicilio</label>
              <input
                type="text"
                id="direccion"
                  aria-required="true"
                :aria-invalid="ariaInvalido('direccion')" :aria-describedby="ariaDescrito('direccion')"
                v-model="direccion"
                maxlength="200"
                placeholder="Calle Uría 10, 3º B, Oviedo"
              />
              <p v-if="errores.direccion" id="error-direccion" class="campo-error">{{ errores.direccion }}</p>
            </template>

            <div class="solicitar__row">
              <div>
                <label class="obligatorio" for="fecha">Fecha de inicio</label>
                <input
                  type="date"
                  id="fecha"
                  aria-required="true"
                  :min="hoy"
                  :aria-invalid="ariaInvalido('fechaInicio')" :aria-describedby="ariaDescrito('fechaInicio')"
                  v-model="fechaInicio"
                />
                <p v-if="errores.fechaInicio" id="error-fechaInicio" class="campo-error">{{ errores.fechaInicio }}</p>
              </div>
              <div>
                <label for="fecha-fin">Fecha de fin (opcional)</label>
                <input
                  type="date"
                  id="fecha-fin"
                  v-model="fechaFin"
                  :min="fechaInicio || hoy"
                  :aria-invalid="ariaInvalido('fechaFin')" :aria-describedby="ariaDescrito('fechaFin')"
                />
                <p v-if="errores.fechaFin" id="error-fechaFin" class="campo-error">{{ errores.fechaFin }}</p>
              </div>
            </div>

            <div class="solicitar__row">
              <div>
                <label class="obligatorio" for="hora-inicio">Hora de inicio</label>
                <input
                  type="time"
                  id="hora-inicio"
                  aria-required="true"
                  :aria-invalid="ariaInvalido('horaInicio')" :aria-describedby="ariaDescrito('horaInicio')"
                  v-model="horaInicio"
                />
                <p v-if="errores.horaInicio" id="error-horaInicio" class="campo-error">{{ errores.horaInicio }}</p>
              </div>
              <div>
                <label class="obligatorio" for="hora-fin">Hora de fin</label>
                <input
                  type="time"
                  id="hora-fin"
                  aria-required="true"
                  :aria-invalid="ariaInvalido('horaFin')" :aria-describedby="ariaDescrito('horaFin')"
                  v-model="horaFin"
                />
                <p v-if="errores.horaFin" id="error-horaFin" class="campo-error">{{ errores.horaFin }}</p>
              </div>
            </div>
            <p class="solicitar__ayuda">
              Si el cuidado dura varios días, la hora de inicio es la del primer día
              y la de fin la del último.
            </p>

        </div>

        <div v-show="paso === 3" id="solicitar-paso-3" tabindex="-1" class="solicitar__paso">
            <h2 class="titulo-seccion">
              {{ personas.length > 1 ? "Las personas cuidadas" : "La persona cuidada" }}
            </h2>

            <p v-if="!grupo" class="solicitar__ayuda">
              Elige arriba quién necesita cuidados y te pediremos los datos que hacen
              falta.
            </p>

            <template v-else>
              <div
                v-for="(persona, indice) in personas"
                :key="indice"
                class="solicitar__persona"
              >
                <p v-if="personas.length > 1" class="solicitar__titulo-grupo">
                  Persona {{ indice + 1 }}
                </p>
                <div class="solicitar__row">
                  <div v-if="PEDIR_NOMBRE_PERSONA">
                    <label class="obligatorio" :for="indice === 0 ? 'paciente' : 'paciente-' + (indice + 1)"
                      >Nombre de pila de la persona cuidada</label
                    >
                    <input
                      type="text"
                      :id="indice === 0 ? 'paciente' : 'paciente-' + (indice + 1)"
                      :aria-invalid="ariaInvalido(clave(indice, 'nombre'))"
                      :aria-describedby="ariaDescrito(clave(indice, 'nombre'))"
                      v-model="persona.nombre"
                      maxlength="100"
                      :placeholder="grupoDePersona(indice).ejemploNombre"
                    />
                    <p
                      v-if="errores[clave(indice, 'nombre')]"
                      :id="'error-' + clave(indice, 'nombre')"
                      class="campo-error"
                    >
                      {{ errores[clave(indice, 'nombre')] }}
                    </p>
                  </div>
                  <div>
                    <label class="obligatorio" :for="indice === 0 ? 'edad' : 'edad-' + (indice + 1)"
                      >Edad de la persona cuidada</label
                    >
                    <input
                      type="number"
                      :id="indice === 0 ? 'edad' : 'edad-' + (indice + 1)"
                      v-model="persona.edad"
                      :min="grupoDePersona(indice).edadMin"
                      :max="grupoDePersona(indice).edadMax"
                      step="1"
                      :aria-invalid="ariaInvalido(clave(indice, 'edad'))"
                      :aria-describedby="ariaDescrito(clave(indice, 'edad'))"
                      :placeholder="grupoDePersona(indice).ejemploEdad"
                    />
                    <p
                      v-if="errores[clave(indice, 'edad')]"
                      :id="'error-' + clave(indice, 'edad')"
                      class="campo-error"
                    >
                      {{ errores[clave(indice, 'edad')] }}
                    </p>
                  </div>
                </div>

                <!-- Con varias personas, cada una enseña su grupo (el de la primera es el de arriba) -->
                <div v-if="personas.length > 1" class="solicitar__grupo-persona">
                  <label class="obligatorio" :for="'grupo-' + (indice + 1)">Grupo de edad</label>
                  <select
                    :id="'grupo-' + (indice + 1)"
                    :value="codigoDeGrupo(indice)"
                    :aria-invalid="ariaInvalido(clave(indice, 'grupoEdad'))"
                    :aria-describedby="ariaDescrito(clave(indice, 'grupoEdad'))"
                    @change="cambiarGrupo(indice, $event.target.value)"
                  >
                    <option value="">Elige un grupo</option>
                    <option
                      v-for="opcion in gruposActivos()"
                      :key="opcion.codigo"
                      :value="opcion.codigo"
                    >
                      {{ opcion.nombre }} ({{ opcion.edades }})
                    </option>
                  </select>
                  <p
                    v-if="errores[clave(indice, 'grupoEdad')]"
                    :id="'error-' + clave(indice, 'grupoEdad')"
                    class="campo-error"
                  >
                    {{ errores[clave(indice, 'grupoEdad')] }}
                  </p>
                </div>

                <button
                  v-if="indice > 0"
                  type="button"
                  class="btn btn--secondary solicitar__quitar"
                  @click="quitarPersona(indice)"
                >
                  Quitar a la persona {{ indice + 1 }}
                </button>
              </div>

              <p v-if="personas.length > 1" class="solicitar__ayuda">
                Cada persona tiene su propio grupo de edad: así puedes pedir, por
                ejemplo, ayuda para dos personas mayores en la misma solicitud.
              </p>

              <button
                v-if="personas.length < 5"
                type="button"
                class="btn btn--secondary solicitar__anadir"
                @click="anadirPersona"
              >
                + Añadir otra persona
              </button>
              <p v-else class="solicitar__ayuda">
                Puedes indicar hasta 5 personas en una misma solicitud.
              </p>

            </template>

          <template v-if="grupo">
      <p class="solicitar__titulo-grupo">
        Ayuda que necesita (opcional)
      </p>
      <p class="solicitar__ayuda">
        Marca solo lo imprescindible para el servicio. No hace falta indicar
        enfermedades ni diagnósticos.
      </p>
      <div class="solicitar__necesidades">
        <label
          v-for="tarea in TAREAS"
          :key="tarea.codigo"
          class="solicitar__check"
          :class="{
            'solicitar__check--marcado': necesidades.includes(tarea.codigo),
          }"
        >
          <input
            type="checkbox"
            :id="'necesidad-' + tarea.codigo"
            :value="tarea.codigo"
            v-model="necesidades"
          />
          {{ tarea.nombre }}
        </label>
      </div>
          </template>
        </div>

        <div v-show="paso === 4" id="solicitar-paso-4" tabindex="-1" class="solicitar__paso">
          <h2 class="titulo-seccion">Revisa y envía</h2>
          <dl class="solicitar__resumen">
            <dt>Para</dt>
            <dd>{{ resumenPara }}</dd>
            <dt>Dónde</dt>
            <dd>{{ resumenDonde }}</dd>
            <dt>Cuándo</dt>
            <dd>{{ resumenCuando }}</dd>
          </dl>
            <div class="solicitar__consentimiento">
              <label class="solicitar__consentimiento-check" for="consentimiento">
                <input
                  type="checkbox"
                  id="consentimiento"
                  aria-required="true"
                  :aria-invalid="ariaInvalido('consentimiento')"
                  :aria-describedby="ariaDescrito('consentimiento')"
                  v-model="consentimiento"
                />
                <span>
                  Acepto que Xuntinos trate los datos de la persona cuidada ({{ DATOS_CONSENTIDOS }},
                  que pueden referirse a su salud) y los
                  comparta solo con la persona cuidadora elegida, para gestionar esta solicitud.
                  Confirmo que soy quien la cuida o que tengo su permiso para darlos. Más
                  información en la
                  <RouterLink to="/privacidad" target="_blank">política de privacidad</RouterLink>.
                </span>
              </label>
              <p v-if="errores.consentimiento" id="error-consentimiento" class="campo-error">{{ errores.consentimiento }}</p>
            </div>

            <div v-if="PAGOS_ACTIVOS && estimacion" class="solicitar__precio" data-testid="precio-estimado">
              <p class="solicitar__titulo-grupo">Precio estimado</p>
              <p class="solicitar__precio-linea">
                {{ estimacion.horas }} {{ estimacion.horas === 1 ? "hora" : "horas" }}
                × {{ formatearEuros(estimacion.tarifaHora) }}/hora =
                {{ formatearEuros(estimacion.base) }}
              </p>
              <p v-if="estimacion.personasExtra > 0" class="solicitar__precio-linea">
                + {{ estimacion.personasExtra }}
                {{ estimacion.personasExtra === 1 ? "persona extra" : "personas extra" }}
                ({{ estimacion.recargoPorcentaje }} % cada una) =
                {{ formatearEuros(estimacion.recargo) }}
              </p>
              <p class="solicitar__precio-total">
                Total estimado: {{ formatearEuros(estimacion.total) }}
              </p>
              <p class="solicitar__ayuda" data-testid="desplazamiento-incluido">
                La tarifa incluye el desplazamiento de la persona cuidadora.
              </p>
              <p class="solicitar__ayuda">
                Es una estimación. El importe final se calcula cuando la persona
                cuidadora completa el servicio y lo pagas desde "Mis pagos".
              </p>
            </div>

        </div>

        <p role="alert" v-if="error" class="solicitar__error">{{ error }}</p>

        <div class="solicitar__botones">
          <button v-if="paso > 1" type="button" class="solicitar__atras" @click="pasoAnterior">Atrás</button>
          <button v-if="paso < 4" type="button" class="solicitar__siguiente" @click="pasoSiguiente">Siguiente</button>
          <button v-show="paso === 4" type="submit" class="btn btn--primary solicitar__enviar">Enviar solicitud</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.solicitar {
  min-height: 100vh;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: var(--gap-lg) 20px;
  /* width: 100% hace falta porque, con margin auto, la caja se encoge al contenido */
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
}
.solicitar__back {
  display: inline-block;
  margin-bottom: 20px;
  color: var(--color-accent-dark);
  text-decoration: none;
}
.solicitar h1 {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 2.6rem;
  line-height: 1.1;
  margin: 0 0 8px;
}
.solicitar__subtitle {
  color: var(--color-text-muted);
  font-size: 1.05rem;
  margin: 0 0 24px;
}
/* Progreso: tres pasos numerados */
.solicitar__progreso {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  list-style: none;
  padding: 0;
  margin: 0 0 20px;
}
.solicitar__progreso-paso {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-muted);
  font-size: 1.05rem;
}
.solicitar__progreso-paso--actual {
  color: var(--color-text);
  font-weight: bold;
}
.solicitar__progreso-numero {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--color-border);
  background-color: var(--color-white);
  font-size: 1.15rem;
  font-weight: bold;
}
.solicitar__progreso-paso--actual .solicitar__progreso-numero {
  border-color: var(--color-accent-dark);
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}
/* Tarjeta blanca y limpia, sin cristal */
.solicitar__box {
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 0;
}
/* Cada paso es una columna, como el formulario: así la etiqueta queda encima de su campo */
.solicitar__paso {
  display: flex;
  flex-direction: column;
}
.solicitar__paso:focus {
  outline: none;
}
/* Resumen del último paso */
.solicitar__resumen {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 16px;
  background-color: var(--color-secondary-bg);
  border-radius: 16px;
  padding: 16px 20px;
  margin: 0 0 var(--gap-md);
}
.solicitar__resumen dt {
  font-weight: bold;
}
.solicitar__resumen dd {
  margin: 0;
}
/* Botones Atrás / Siguiente / Enviar */
.solicitar__botones {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
.solicitar__atras,
.solicitar__siguiente {
  padding: 14px 28px;
  border-radius: var(--radius-pill);
  font-family: inherit;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}
.solicitar__atras {
  border: 2px solid var(--color-accent-dark);
  background-color: var(--color-white);
  color: var(--color-accent-dark);
}
.solicitar__siguiente {
  border: 2px solid var(--color-accent-dark);
  background-color: var(--color-accent-dark);
  color: var(--color-white);
}
/* Etiquetas, campos y títulos de sección vienen de base.css (clases "formulario" y "titulo-seccion") */
.solicitar__form {
  padding: 28px 32px 32px;

  & .titulo-seccion:first-child {
    margin-top: 0;
  }
  & .solicitar__paso > .titulo-seccion:first-child {
    margin-top: 0;
  }

  /* Dentro del formulario para ganar a la regla "label" de base.css (negrita) */
  & .solicitar__check {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: normal;
    font-size: 0.95rem;
    margin-bottom: 0;
    padding: 10px 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-input);
    background-color: var(--color-white);
    cursor: pointer;
  }

  /* Casilla de consentimiento: mismo aspecto que las de necesidades, pero con un texto largo */
  & .solicitar__consentimiento-check {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-weight: normal;
    font-size: 0.95rem;
    margin-top: 16px;
    margin-bottom: 0;
    padding: 10px 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-input);
    background-color: var(--color-white);
    cursor: pointer;
  }

  & .solicitar__consentimiento-check input {
    accent-color: var(--color-accent);
    width: 16px;
    height: 16px;
    padding: 0;
    margin: 2px 0 0;
    flex-shrink: 0;
  }

  & .solicitar__check--marcado {
    border-color: var(--color-accent);
    background-color: var(--color-accent-bg);
    font-weight: bold;
  }

  & .solicitar__check input {
    accent-color: var(--color-accent);
    width: 16px;
    height: 16px;
    padding: 0;
    margin: 0;
  }

  & .btn {
    padding: 14px 28px;
    border-radius: var(--radius-pill);
  }
}

.solicitar__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 20px;

  & > div {
    display: flex;
    flex-direction: column;
  }
}

.solicitar__persona {
  margin-bottom: var(--gap-sm);
}

.solicitar__grupo-persona {
  display: flex;
  flex-direction: column;
  margin-bottom: var(--gap-sm);
}

.solicitar__anadir,
.solicitar__quitar {
  margin-bottom: var(--gap-md);
}

/* "Quitar" va en rojo suave para que se vea que borra a una persona (el selector largo gana a .btn--secondary) */
.solicitar__form .solicitar__quitar {
  background-color: var(--color-error-bg);
  border-color: var(--color-error-border);
  color: var(--color-error);
}

@media (hover: hover) {
  .solicitar__form .solicitar__quitar:hover {
    border-color: var(--color-error);
  }
}

.solicitar__titulo-grupo {
  font-weight: bold;
  font-size: 0.95rem;
  margin: 0 0 8px;
}

/* Aviso mientras no se ha elegido el grupo de edad */
.solicitar__precio {
  background-color: var(--color-secondary-bg);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: var(--gap-sm) var(--gap-md);
  margin: var(--gap-md) 0;
}

.solicitar__precio-linea {
  margin: 0 0 4px;
}

.solicitar__precio-total {
  font-weight: 700;
  font-size: 1.1rem;
  margin: var(--gap-sm) 0 4px;
}

.solicitar__ayuda {
  color: var(--color-text-muted);
  font-size: 0.95rem;
  margin: 0 0 var(--gap-md);
}

.solicitar__grupos {
  margin-bottom: var(--gap-md);
}

.solicitar__necesidades {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: var(--gap-md);
}

.solicitar__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
  margin: -4px 0 16px;
}

.solicitar__opciones {
  display: flex;
  gap: var(--gap-sm);
  margin-bottom: var(--gap-md);
}

.solicitar__opcion {
  flex: 1;
  padding: 14px 10px;
  border-radius: var(--radius-input);
  border: 2px solid var(--color-border);
  background-color: var(--color-white);
  color: var(--color-text);
  font-size: 1rem;
  cursor: pointer;
  font-family: inherit;
}

.solicitar__opcion--active {
  border-color: var(--color-accent);
  background-color: var(--color-accent-bg);
  font-weight: bold;
}

/* Los grupos de edad y el tipo de cuidado son botones grandes, como en el prototipo */
.solicitar__paso .titulo-seccion {
  font-family: var(--font-display);
  color: var(--color-accent-dark);
  font-size: 1.7rem;
  font-weight: 600;
  text-transform: none;
  letter-spacing: normal;
}
.solicitar__grupos :deep(.grupos__lista) {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
.solicitar__grupos :deep(.grupos__opcion) {
  justify-content: center;
  text-align: center;
  padding: 18px 12px;
  border: 2px solid var(--color-accent-dark);
  border-radius: 16px;
  color: var(--color-accent-dark);
}
.solicitar__grupos :deep(.grupos__opcion input) {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.solicitar__grupos :deep(.grupos__opcion:focus-within) {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
.solicitar__grupos :deep(.grupos__nombre) {
  font-size: 1.05rem;
  font-weight: bold;
}
.solicitar__grupos :deep(.grupos__edades) {
  color: inherit;
  opacity: 0.8;
}
.solicitar__grupos :deep(.grupos__opcion--marcada) {
  background-color: var(--color-accent-dark);
  border-color: var(--color-accent-dark);
  color: var(--color-white);
}
.solicitar__opcion {
  padding: 18px 10px;
  border-radius: 16px;
  border: 2px solid var(--color-accent-dark);
  color: var(--color-accent-dark);
  font-weight: bold;
  font-size: 1.05rem;
}
.solicitar__opcion--active {
  background-color: var(--color-accent-dark);
  border-color: var(--color-accent-dark);
  color: var(--color-white);
}

@media (hover: hover) {
  .solicitar__form .solicitar__check:hover,
  .solicitar__opcion:hover {
    border-color: var(--color-accent);
  }
}

@media (max-width: 768px) {
  .solicitar {
    padding: 24px 16px;
  }

  .solicitar h1 {
    font-size: 2rem;
  }

  .solicitar__form {
    padding: 24px 20px 28px;
  }

  .solicitar__row {
    grid-template-columns: 1fr;
  }

  .solicitar__necesidades {
    grid-template-columns: 1fr;
  }
}
</style>