<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import CuidadorRepository from "@/repositories/CuidadorRepository";
import SolicitudRepository from "@/repositories/SolicitudRepository";
import VerificacionRepository from "@/repositories/VerificacionRepository";
import InsigniaVerificado from "@/components/InsigniaVerificado.vue";
import FotoCuidador from "@/components/FotoCuidador.vue";
import SelectorGrupos from "@/components/SelectorGrupos.vue";
import SugerenciasMunicipios from "@/components/SugerenciasMunicipios.vue";
import { TAREAS } from "@/utils/catalogoTareas";
import {
  codigoModalidad,
  buscarModalidad,
  buscarExtra,
} from "@/utils/catalogoModalidades";
import { mensajeDeError } from "@/utils/mensajeDeError";
import { textoDistancia } from "@/utils/textoDistancia";
import { PAGOS_ACTIVOS } from "@/utils/funcionesBeta";

const cuidadorRepository = new CuidadorRepository();
const solicitudRepository = new SolicitudRepository();
const verificacionRepository = new VerificacionRepository();
const cuidadores = ref([]);
// Qué tiene verificado cada persona cuidadora, según su id: { 3: { titulacionVerificada, ... } }
const verificados = ref({});
const busqueda = ref("");
const ciudadBuscada = ref("");
// Desde la portada se puede llegar con el tipo ya elegido: /buscar?tipo=hospitalario
const route = useRoute();
const tipoDeLaUrl = route?.query?.tipo;
const tipoBuscado = ref(
  tipoDeLaUrl === "hospitalario" || tipoDeLaUrl === "domicilio" ? tipoDeLaUrl : "todos",
);
const sexoBuscado = ref("todos");
const serviciosBuscados = ref([]);
// Código del grupo de edad elegido ("" = cualquier edad)
const grupoBuscado = ref("");
const soloDisponibles = ref(false);

// «Ver resultados» lleva a la lista (los filtros ya se aplican al cambiarlos)
function verResultados() {
  const lista = document.getElementById("buscar-resultados");
  if (lista) {
    lista.scrollIntoView({ behavior: "smooth", block: "start" });
    lista.focus({ preventScroll: true });
  }
}

// Los dos paneles grandes de arriba: pulsar el que ya está elegido vuelve a "todos"
function elegirTipo(tipo) {
  tipoBuscado.value = tipoBuscado.value === tipo ? "todos" : tipo;
}
const soloVehiculo = ref(false);
const valoracionMinima = ref(0);
const fechaDesde = ref("");
const fechaHasta = ref("");
// Horas opcionales (HH:mm): sin ellas se busca el día completo
const horaDesde = ref("");
const horaHasta = ref("");
const idsOcupados = ref([]);
const errorFechas = ref("");
const cargando = ref(true);
const error = ref("");

// Ordenar por cercanía: la familia escribe su ciudad o código postal y se ordena de la más cerca a la más lejos
const lugarCerca = ref("");
// Kilómetros de cada persona cuidadora, por id: { 3: 25.1, 7: 400 }
const distancias = ref({});
const ordenadoPorCercania = ref(false);
const lugarOrdenado = ref("");
const buscandoCerca = ref(false);
const errorCerca = ref("");

onMounted(async () => {
  try {
    cuidadores.value = await cuidadorRepository.getAll();
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudieron cargar las personas cuidadoras.");
  } finally {
    cargando.value = false;
  }
  cargarVerificados();
});

// Las insignias son un extra: si no se pueden pedir, la búsqueda sigue funcionando sin ellas
async function cargarVerificados() {
  try {
    const lista = await verificacionRepository.getPublicas();
    const porId = {};
    for (const fila of lista) {
      porId[fila.cuidadorId] = fila;
    }
    verificados.value = porId;
  } catch {
    verificados.value = {};
  }
}

function verificadoDe(cuidador) {
  return verificados.value[cuidador.id] || {};
}

// Pide al servidor las distancias. Solo se hace al pulsar el botón (no al escribir),
// para no preguntar por cada letra
async function ordenarPorCercania() {
  errorCerca.value = "";
  const lugar = lugarCerca.value.trim();

  if (lugar === "") {
    errorCerca.value = "Escribe tu ciudad o tu código postal";
    return;
  }

  buscandoCerca.value = true;
  try {
    const respuesta = await cuidadorRepository.getCerca(lugar);

    if (!respuesta.lugarEncontrado) {
      quitarOrdenPorCercania();
      errorCerca.value = "No hemos encontrado ese lugar. Prueba con el nombre de la ciudad o con el código postal";
      return;
    }

    const nuevas = {};
    for (const distancia of respuesta.distancias) {
      nuevas[distancia.cuidadorId] = distancia.km;
    }
    distancias.value = nuevas;
    lugarOrdenado.value = lugar;
    ordenadoPorCercania.value = true;
  } catch (err) {
    errorCerca.value = mensajeDeError(err, "No se pudo calcular la cercanía.");
  } finally {
    buscandoCerca.value = false;
  }
}

function quitarOrdenPorCercania() {
  distancias.value = {};
  ordenadoPorCercania.value = false;
  lugarOrdenado.value = "";
}

// Cada vez que cambia una fecha o una hora se vuelve a preguntar al servidor
// qué cuidadores tienen un servicio aceptado en esos días y horas
async function comprobarFechas() {
  errorFechas.value = "";
  idsOcupados.value = [];

  // Sin fecha de inicio no hay nada que comprobar
  if (!fechaDesde.value) {
    return;
  }

  // Las fechas vienen como "2026-11-01", así que se pueden comparar como texto
  if (fechaHasta.value && fechaHasta.value < fechaDesde.value) {
    errorFechas.value = "La fecha de fin no puede ser anterior a la de inicio";
    return;
  }

  // Si se busca un solo día y se dan las dos horas, la de fin tiene que ser posterior
  // (las horas tienen formato HH:mm, así que también se pueden comparar como texto)
  const unSoloDia = !fechaHasta.value || fechaHasta.value === fechaDesde.value;
  if (unSoloDia && horaDesde.value && horaHasta.value && horaHasta.value <= horaDesde.value) {
    errorFechas.value = "La hora de fin tiene que ser posterior a la de inicio";
    return;
  }

  try {
    idsOcupados.value = await solicitudRepository.getCuidadoresOcupados(
      fechaDesde.value,
      fechaHasta.value,
      horaDesde.value,
      horaHasta.value,
    );
  } catch (err) {
    errorFechas.value = mensajeDeError(err, "No se pudo comprobar la disponibilidad por fechas.");
  }
}

watch([fechaDesde, fechaHasta, horaDesde, horaHasta], comprobarFechas);

// Un cuidador sin tipo de cuidado se trata como "ambos"
function tipoDe(cuidador) {
  return cuidador.tipoCuidado || "ambos";
}

// Un cuidador sin servicios se trata como una lista vacía
function serviciosDe(cuidador) {
  return cuidador.servicios || [];
}

// El primer nombre, para el botón «Ver perfil de Ana»
function primerNombre(cuidador) {
  return cuidador.usuarioNombre.trim().split(" ")[0];
}

// El nombre del tipo de cuidado de la etiqueta («Hospitalario», «A domicilio»...)
function nombreDelTipo(cuidador) {
  const modalidad = buscarModalidad(codigoModalidad(tipoDe(cuidador)));
  return modalidad ? modalidad.nombre : "";
}

// Una persona cuidadora sin grupos de edad indicados se trata como una lista vacía
function gruposDe(cuidador) {
  return cuidador.gruposEdad || [];
}

// Con un grupo elegido, la persona cuidadora tiene que haberlo marcado en su perfil
// (quien no ha indicado ningún grupo no sale, porque no sabemos a quién cuida)
function cuidaAlGrupo(cuidador) {
  return grupoBuscado.value === "" || gruposDe(cuidador).includes(grupoBuscado.value);
}

// El cuidador tiene que ofrecer TODOS los servicios que se han marcado
function tieneLosServicios(cuidador) {
  for (const codigo of serviciosBuscados.value) {
    if (!serviciosDe(cuidador).includes(codigo)) {
      return false;
    }
  }
  return true;
}

const cuidadoresFiltrados = computed(() => {
  return cuidadores.value.filter((cuidador) => {
    const coincideTexto =
      cuidador.usuarioNombre
        .toLowerCase()
        .includes(busqueda.value.toLowerCase()) ||
      cuidador.especialidad
        .toLowerCase()
        .includes(busqueda.value.toLowerCase());

    // Si el cuidador no tiene ciudad, lo tratamos como texto vacío
    const coincideCiudad = (cuidador.ciudad || "")
      .toLowerCase()
      .includes(ciudadBuscada.value.trim().toLowerCase());

    // Quien ofrece "ambos" sirve para hospitalario y para domicilio
    const coincideTipo =
      tipoBuscado.value === "todos" ||
      tipoDe(cuidador) === "ambos" ||
      tipoDe(cuidador) === tipoBuscado.value;

    // Con "todos" vale cualquiera; si no, el cuidador tiene que haber indicado ese sexo
    const coincideSexo =
      sexoBuscado.value === "todos" || cuidador.sexo === sexoBuscado.value;

    const coincideServicios = tieneLosServicios(cuidador);

    const coincideGrupo = cuidaAlGrupo(cuidador);

    // Si el filtro no está activado, todos los cuidadores valen
    const coincideDisponible =
      !soloDisponibles.value || cuidador.disponibleAhora;
    const coincideVehiculo = !soloVehiculo.value || cuidador.tieneVehiculo;

    // Sin valoraciones, la media es null: solo vale si no se pide mínima
    const coincideValoracion =
      valoracionMinima.value === 0 ||
      (cuidador.valoracionMedia !== null &&
        cuidador.valoracionMedia >= valoracionMinima.value);

    // Se quita a quien ya tiene un servicio aceptado en las fechas elegidas
    const coincideFechas = !idsOcupados.value.includes(cuidador.id);

    return (
      coincideTexto &&
      coincideCiudad &&
      coincideTipo &&
      coincideSexo &&
      coincideServicios &&
      coincideGrupo &&
      coincideDisponible &&
      coincideVehiculo &&
      coincideValoracion &&
      coincideFechas
    );
  });
});

// Lo que se enseña: los filtrados y, si se ha pedido, ordenados de la persona más cerca a la más lejos.
// Quien no tiene distancia (no ha puesto ciudad o no se encuentra) va al final, en su orden de siempre
const cuidadoresMostrados = computed(() => {
  if (!ordenadoPorCercania.value) {
    return cuidadoresFiltrados.value;
  }

  const conDistancia = [];
  const sinDistancia = [];
  for (const cuidador of cuidadoresFiltrados.value) {
    if (distancias.value[cuidador.id] !== undefined) {
      conDistancia.push(cuidador);
    } else {
      sinDistancia.push(cuidador);
    }
  }
  conDistancia.sort((a, b) => distancias.value[a.id] - distancias.value[b.id]);
  return [...conDistancia, ...sinDistancia];
});
</script>

<template>
  <div class="buscar">
    <header class="buscar__header">
      <h1>Personas cuidadoras <span class="buscar__resalte">cerca de ti</span></h1>
      <p>Cuéntanos dónde se necesita compañía y te mostramos quién puede ir.</p>
    </header>

    <div class="buscar__paneles" role="group" aria-labelledby="buscar-paneles-titulo">
      <p id="buscar-paneles-titulo" class="buscar__paneles-titulo">
        ¿Dónde necesitas el acompañamiento?
      </p>
      <div class="buscar__paneles-fila">
        <button
          id="filtro-tipo-hospitalario"
          type="button"
          class="buscar__panel"
          :class="{ 'buscar__panel--activo': tipoBuscado === 'hospitalario' }"
          :aria-pressed="tipoBuscado === 'hospitalario'"
          @click="elegirTipo('hospitalario')"
        >
          <span class="buscar__panel-titulo">En el hospital</span>
          <span class="buscar__panel-texto">
            Alguien que haga compañía en la planta, mientras la familia descansa o trabaja.
          </span>
        </button>
        <button
          id="filtro-tipo-domicilio"
          type="button"
          class="buscar__panel"
          :class="{ 'buscar__panel--activo': tipoBuscado === 'domicilio' }"
          :aria-pressed="tipoBuscado === 'domicilio'"
          @click="elegirTipo('domicilio')"
        >
          <span class="buscar__panel-titulo">En casa</span>
          <span class="buscar__panel-texto">
            Ratos en el domicilio: compañía, paseos y ayuda cerca, por horas o por días.
          </span>
        </button>
      </div>
    </div>

    <form class="buscar__barra" @submit.prevent="verResultados">
      <div class="buscar__barra-ciudad">
        <label for="filtro-ciudad">Ciudad</label>
        <input
          type="text"
          id="filtro-ciudad"
          list="lista-municipios"
          autocomplete="off"
          v-model="ciudadBuscada"
          placeholder="Oviedo, Gijón, Avilés…"
          class="buscar__input buscar__input--ciudad"
        />
        <SugerenciasMunicipios :texto="ciudadBuscada" />
      </div>
      <button
        id="filtro-disponible"
        type="button"
        class="buscar__pastilla"
        :class="{ 'buscar__pastilla--activa': soloDisponibles }"
        :aria-pressed="soloDisponibles"
        @click="soloDisponibles = !soloDisponibles"
      >
        Solo disponibles hoy
      </button>
      <button type="submit" id="buscar-ver-resultados" class="buscar__ver">Ver resultados</button>
    </form>

    <details class="buscar__mas">
      <summary>Más filtros</summary>
      <div class="buscar__filters">
        <div class="buscar__filter-group">
          <label for="filtro-nombre">Nombre o especialidad</label>
          <input
            type="text"
            id="filtro-nombre"
            v-model="busqueda"
            placeholder="Buscar por nombre o especialidad..."
            class="buscar__input buscar__input--ciudad"
          />
        </div>

        <!-- La edad de la persona que necesita cuidados es lo primero que se elige -->
        <div class="buscar__filter-group buscar__filter-group--ancho buscar__filter-group--primero">
          <SelectorGrupos
            v-model="grupoBuscado"
            legend="Edad de la persona que necesita cuidados"
            texto-todos="Cualquier edad"
            name="filtro-grupo"
          />
        </div>

        <div class="buscar__filter-group">
          <label for="cerca-lugar">Ordenar por cercanía</label>
          <div class="buscar__cerca">
            <input
              type="text"
              id="cerca-lugar"
              v-model="lugarCerca"
              placeholder="Tu ciudad o código postal"
              class="buscar__input buscar__input--ciudad"
              @keydown.enter.prevent="ordenarPorCercania"
            />
            <button
              type="button"
              id="cerca-buscar"
              class="btn btn--secondary"
              :disabled="buscandoCerca"
              @click="ordenarPorCercania"
            >
              {{ buscandoCerca ? "Calculando…" : "Ver quién está más cerca" }}
            </button>
          </div>
          <p class="buscar__cerca-nota">
            Solo sirve para medir la distancia hasta la ciudad de cada persona cuidadora; no se guarda.
          </p>
          <p role="alert" v-if="errorCerca" class="buscar__error">{{ errorCerca }}</p>
        </div>

        <div class="buscar__filter-group">
          <p class="buscar__filter-titulo">Fechas del servicio</p>
          <div class="buscar__fechas">
            <div class="buscar__fecha">
              <label for="filtro-fecha-desde">Desde</label>
              <input
                type="date"
                id="filtro-fecha-desde"
                v-model="fechaDesde"
                class="buscar__input buscar__input--fecha"
              />
            </div>
            <div class="buscar__fecha">
              <label for="filtro-fecha-hasta">Hasta</label>
              <input
                type="date"
                id="filtro-fecha-hasta"
                v-model="fechaHasta"
                class="buscar__input buscar__input--fecha"
              />
            </div>
          </div>
          <div class="buscar__fechas">
            <div class="buscar__fecha">
              <label for="filtro-hora-desde">Desde las (opcional)</label>
              <input
                type="time"
                id="filtro-hora-desde"
                v-model="horaDesde"
                class="buscar__input buscar__input--fecha"
              />
            </div>
            <div class="buscar__fecha">
              <label for="filtro-hora-hasta">Hasta las (opcional)</label>
              <input
                type="time"
                id="filtro-hora-hasta"
                v-model="horaHasta"
                class="buscar__input buscar__input--fecha"
              />
            </div>
          </div>
          <p role="alert" v-if="errorFechas" class="buscar__error">{{ errorFechas }}</p>
        </div>

        <div class="buscar__filter-group">
          <label>Sexo de la persona cuidadora</label>
          <div class="buscar__filter-options">
            <button
              id="filtro-sexo-todos"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': sexoBuscado === 'todos' }"
              @click="sexoBuscado = 'todos'"
            >
              Cualquiera
            </button>
            <button
              id="filtro-sexo-mujer"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': sexoBuscado === 'MUJER' }"
              @click="sexoBuscado = 'MUJER'"
            >
              Mujer
            </button>
            <button
              id="filtro-sexo-hombre"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': sexoBuscado === 'HOMBRE' }"
              @click="sexoBuscado = 'HOMBRE'"
            >
              Hombre
            </button>
          </div>
        </div>

        <div class="buscar__filter-group">
          <label>Vehículo propio</label>
          <div class="buscar__filter-options">
            <button
              id="filtro-indiferente"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': !soloVehiculo }"
              @click="soloVehiculo = false"
            >
              Indiferente
            </button>
            <button
              id="filtro-vehiculo"
              :data-icono="buscarExtra('vehiculo').icono"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': soloVehiculo }"
              @click="soloVehiculo = true"
            >
              Con vehículo propio
            </button>
          </div>
        </div>

        <div class="buscar__filter-group">
          <label>Valoración mínima</label>
          <div class="buscar__filter-options">
            <button
              id="filtro-valoracion-0"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': valoracionMinima === 0 }"
              @click="valoracionMinima = 0"
            >
              Cualquiera
            </button>
            <button
              id="filtro-valoracion-3"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': valoracionMinima === 3 }"
              @click="valoracionMinima = 3"
            >
              3 ⭐ o más
            </button>
            <button
              id="filtro-valoracion-4"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': valoracionMinima === 4 }"
              @click="valoracionMinima = 4"
            >
              4 ⭐ o más
            </button>
            <button
              id="filtro-valoracion-45"
              class="buscar__filter-btn"
              :class="{ 'buscar__filter-btn--active': valoracionMinima === 4.5 }"
              @click="valoracionMinima = 4.5"
            >
              4.5 ⭐ o más
            </button>
          </div>
        </div>

        <!-- Los servicios van al final, en un bloque propio de ancho completo -->
        <div class="buscar__filter-group buscar__filter-group--ancho">
          <p class="buscar__filter-titulo">Ayuda que necesitas</p>
          <div class="buscar__servicios">
            <label
              v-for="servicio in TAREAS"
              :key="servicio.codigo"
              class="buscar__check"
              :class="{
                'buscar__check--marcado': serviciosBuscados.includes(
                  servicio.codigo,
                ),
              }"
            >
              <input
                type="checkbox"
                :id="'filtro-servicio-' + servicio.codigo"
                :value="servicio.codigo"
                v-model="serviciosBuscados"
              />
              {{ servicio.nombre }}
            </label>
          </div>
        </div>
      </div>
    </details>

    <p role="alert" v-if="error" class="buscar__error">{{ error }}</p>

    <p id="buscar-resultados" tabindex="-1" class="buscar__count">
      {{ cuidadoresMostrados.length }}
      {{ cuidadoresMostrados.length === 1 ? "persona disponible" : "personas disponibles" }}
    </p>

    <p v-if="ordenadoPorCercania" class="buscar__cerca-estado">
      Ordenadas de la más cerca a la más lejos desde «{{ lugarOrdenado }}».
      <button type="button" id="cerca-quitar" class="buscar__cerca-quitar" @click="quitarOrdenPorCercania">
        Quitar orden
      </button>
    </p>

    <div class="buscar__grid">
      <article class="buscar__card" v-for="cuidador in cuidadoresMostrados" :key="cuidador.id">
        <div class="buscar__card-cabecera">
          <FotoCuidador :foto="cuidador.foto" :nombre="cuidador.usuarioNombre" :tamano="64" />
          <div class="buscar__card-datos">
            <h3>{{ cuidador.usuarioNombre }}</h3>
            <p class="buscar__card-linea">
              <template v-if="cuidador.ciudad">{{ cuidador.ciudad }} · </template>
              <RouterLink
                v-if="cuidador.valoracionMedia !== null"
                :to="{ path: `/cuidador/${cuidador.id}`, query: { valoraciones: 1 } }"
                class="buscar__card-valoracion-enlace"
              >
                <span aria-hidden="true">★ </span>
                <span class="buscar__card-valoracion-texto"
                  >{{ cuidador.valoracionMedia }} ({{ cuidador.numValoraciones }}
                  {{ cuidador.numValoraciones === 1 ? "valoración" : "valoraciones" }})</span
                >
              </RouterLink>
              <template v-else>Sin valoraciones todavía</template>
            </p>
            <p v-if="ordenadoPorCercania && textoDistancia(distancias[cuidador.id])" class="buscar__card-distancia">
              📏 {{ textoDistancia(distancias[cuidador.id]) }}
            </p>
          </div>
        </div>

        <p class="buscar__card-frase">{{ cuidador.especialidad }}</p>

        <div class="buscar__tags">
          <span class="buscar__tag buscar__tag--tipo">{{ nombreDelTipo(cuidador) }}</span>
          <span v-if="cuidador.tieneVehiculo" class="buscar__tag buscar__tag--vehiculo">
            {{ buscarExtra("vehiculo").nombre }}
          </span>
          <span v-if="cuidador.disponibleAhora" class="buscar__tag buscar__tag--disponible">
            {{ buscarExtra("disponible").nombre }}
          </span>
          <InsigniaVerificado
            v-if="verificadoDe(cuidador).titulacionVerificada || verificadoDe(cuidador).antecedentesVerificados"
            :titulacion="!!verificadoDe(cuidador).titulacionVerificada"
            :antecedentes="!!verificadoDe(cuidador).antecedentesVerificados"
          />
        </div>

        <div class="buscar__card-footer">
          <span v-if="PAGOS_ACTIVOS" class="buscar__precio">{{ cuidador.tarifaHora }} €/hora</span>
          <RouterLink :to="`/cuidador/${cuidador.id}`" class="buscar__card-boton"
            >Ver perfil de {{ primerNombre(cuidador) }}</RouterLink
          >
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.buscar {
  width: 100%;
  min-height: 100vh;
  /* El fondo lo pone el body; las manchas de color van detrás, con isolation */
  isolation: isolate;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: var(--gap-lg) 60px;
  max-width: 1200px;
  margin: 0 auto;
}

.buscar__header {
  & h1 {
    margin: 0 0 10px;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(2.2rem, 5vw, 2.9rem);
    line-height: 1.1;
  }

  & p {
    max-width: 640px;
    margin: 0 0 28px;
    font-size: 1.15rem;
    line-height: 1.5;
    color: var(--color-text-muted);
  }
}

.buscar__resalte {
  color: var(--color-accent-dark);
}

/* Los dos paneles grandes: dónde se necesita el acompañamiento */
.buscar__paneles {
  margin-bottom: 30px;
}

.buscar__paneles-titulo {
  margin: 0 0 10px;
  font-weight: bold;
}

.buscar__paneles-fila {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.buscar__panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-height: 120px;
  padding: 18px 20px;
  text-align: left;
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-white);
  border: 2px solid var(--color-border);
  border-radius: 18px;
  cursor: pointer;
  transition: border-color var(--dur-med) var(--ease-out);
}

.buscar__panel-titulo {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: bold;
}

.buscar__panel-texto {
  color: var(--color-text-muted);
  line-height: 1.4;
}

@media (hover: hover) {
  .buscar__panel:hover {
    border-color: var(--color-accent-dark);
  }
}

/* El panel elegido se llena de azul y el texto pasa a blanco */
.buscar__panel--activo {
  background-color: var(--color-accent-dark);
  border-color: var(--color-accent-dark);
  color: var(--color-white);
}

.buscar__panel--activo .buscar__panel-texto {
  color: var(--color-white);
}

@media (max-width: 640px) {
  .buscar__paneles-fila {
    grid-template-columns: 1fr;
  }

  .buscar__panel {
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .buscar__panel {
    transition: none;
  }
}

/* La barra suave de filtros: ciudad, solo disponibles y ver resultados */
.buscar__barra {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: flex-end;
  margin-bottom: 14px;
  padding: 20px 22px;
  background-color: #dce8ee;
  border-radius: 18px;
}

.buscar__barra-ciudad {
  flex: 1 1 260px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.buscar__barra-ciudad label {
  font-weight: bold;
  font-size: 0.95rem;
}

.buscar__barra .buscar__input {
  flex: none;
  height: 48px;
  max-width: none;
  padding: 0 14px;
  background-color: var(--color-white);
  border: 2px solid #8fa6b3;
  border-radius: 12px;
}

.buscar__pastilla,
.buscar__ver {
  height: 48px;
  font-family: inherit;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}

.buscar__pastilla {
  padding: 0 20px;
  color: var(--color-accent-dark);
  background-color: var(--color-white);
  border: 2px solid var(--color-accent-dark);
  border-radius: var(--radius-pill);
}

.buscar__pastilla--activa {
  color: var(--color-white);
  background-color: var(--color-accent-dark);
}

.buscar__ver {
  padding: 0 26px;
  color: var(--color-white);
  background-color: var(--color-accent-dark);
  border: 0;
  border-radius: 12px;
}

/* El resto de filtros, escondidos hasta que se piden */
.buscar__mas {
  margin-bottom: 30px;
}

.buscar__mas summary {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 4px;
  font-weight: bold;
  color: var(--color-accent-dark);
  cursor: pointer;
}

.buscar__mas[open] summary {
  margin-bottom: 12px;
}

.buscar__input {
  flex: 1;
  padding: 12px 16px;
  border-radius: var(--radius-input);
  border: 1px solid var(--color-border);
  font-size: 1rem;
  font-family: inherit;
}

.buscar__input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-bg);
}

.buscar__input--ciudad {
  width: 100%;
  max-width: 320px;
  box-sizing: border-box;
}

/* Ordenar por cercanía: el campo y el botón en una fila */
.buscar__cerca {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.buscar__cerca-nota {
  margin: 6px 0 0;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.buscar__cerca-estado {
  margin: 0 0 12px;
  color: var(--color-secondary);
  font-weight: bold;
  font-size: 0.95rem;
}

.buscar__cerca-quitar {
  margin-left: 8px;
  padding: 0;
  border: none;
  background: none;
  color: var(--color-text);
  font: inherit;
  font-weight: bold;
  text-decoration: underline;
  cursor: pointer;
}

/* A cuántos kilómetros está: una pastilla verde suave bajo la ciudad */
.buscar__card-distancia {
  display: inline-block;
  margin: 6px 0 0;
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  background-color: var(--color-secondary-bg);
  color: var(--color-secondary);
  font-size: 0.85rem;
  font-weight: bold;
}

/* Las dos fechas (y las dos horas) van una al lado de la otra */
.buscar__fechas {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.buscar__fechas + .buscar__fechas {
  margin-top: 12px;
}

.buscar__fecha {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.buscar__input--fecha {
  flex: none;
  padding: 8px 12px;
}

/* Avisos de error: en rojo, como los demás errores */
.buscar__error {
  color: var(--color-error);
  font-size: 0.9rem;
  margin: 8px 0 0;
}

/* Los filtros van por parejas en dos columnas */
.buscar__filters {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 22px 40px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 18px;
  padding: 28px;
  margin-bottom: 8px;
}

/* Los servicios ocupan una fila entera, separada del resto por una línea */
.buscar__filter-group--ancho {
  grid-column: 1 / -1;
  border-top: 1px solid var(--color-neutral-bg);
  padding-top: 22px;
}

/* El filtro de edad va arriba, sin línea de separación */
.buscar__filter-group--primero {
  border-top: none;
  padding-top: 0;
}

.buscar__filter-group {
  /* Títulos de cada filtro: pequeños, en mayúsculas y en gris */
  & > label {
    display: block;
    font-weight: bold;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
    margin-bottom: 10px;
  }
}

.buscar__filter-titulo {
  font-weight: bold;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
  margin: 0 0 10px;
}

.buscar__filter-options {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.buscar__servicios {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.buscar__filter-group .buscar__check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: normal;
  font-size: 0.9rem;
  margin-bottom: 0;
  padding: 8px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background-color: var(--color-white);
  cursor: pointer;
}

.buscar__filter-group .buscar__check:hover {
  border-color: var(--color-accent);
}

.buscar__filter-group .buscar__check--marcado {
  border-color: var(--color-accent);
  background-color: var(--color-accent-bg);
}

.buscar__check input[type="checkbox"] {
  accent-color: var(--color-accent);
  width: 16px;
  height: 16px;
}

.buscar__filter-btn {
  border: 1px solid var(--color-border);
  background-color: var(--color-white);
  color: var(--color-text);
  padding: 8px 16px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  font-size: 0.9rem;
  font-family: inherit;
}

/* El icono va delante del nombre; el texto del botón sigue siendo solo el nombre */
.buscar__filter-btn[data-icono]::before {
  content: attr(data-icono);
  content: attr(data-icono) / "";
  margin-right: 6px;
}

/* Solo en pantallas con ratón: el botón se tiñe un poco al pasar por encima */
@media (hover: hover) {
  .buscar__filter-btn:hover {
    border-color: var(--color-accent);
    background-color: var(--color-accent-bg);
  }
}

/* El filtro activo va en coral suave; el coral sólido se queda para el botón Buscar */
.buscar__filter-btn--active {
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
  border-color: var(--color-accent);
  font-weight: bold;
}

.buscar__count {
  margin: 0 0 16px;
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 500;
  color: var(--color-text);
}

.buscar__count:focus {
  outline: none;
}

/* Dos tarjetas por fila, blancas y sencillas, como en el prototipo */
.buscar__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.buscar__card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;
}

.buscar__card-cabecera {
  display: flex;
  align-items: center;
  gap: 16px;
}

.buscar__card-datos {
  min-width: 0;
}

.buscar__card h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
}

.buscar__card-linea {
  margin: 2px 0 0;
  font-size: 0.95rem;
  color: var(--color-text-muted);
}

.buscar__card-valoracion-enlace {
  color: inherit;
}

.buscar__card-frase {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.125rem;
  line-height: 1.4;
}

.buscar__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.buscar__tag {
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  background-color: #dce8ee;
  font-size: 0.875rem;
  font-weight: 500;
}

/* «Disponible» es la etiqueta que destaca, en ocre */
.buscar__tag--disponible {
  background-color: var(--color-accent);
  color: var(--color-text);
  font-weight: bold;
}

.buscar__card-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.buscar__precio {
  font-size: 1.25rem;
  font-weight: bold;
}

.buscar__card-boton {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 20px;
  border: 2px solid var(--color-accent-dark);
  border-radius: 12px;
  color: var(--color-accent-dark);
  font-weight: bold;
  text-decoration: none;
}

@media (max-width: 900px) {
  .buscar {
    padding: 24px 20px;
  }

  .buscar__grid {
    grid-template-columns: 1fr;
  }

  .buscar__filters {
    grid-template-columns: 1fr;
    padding: 20px;
  }

  .buscar__filter-group--ancho {
    grid-column: auto;
  }

  .buscar__input--ciudad {
    max-width: none;
  }

  .buscar__filter-options {
    gap: 8px;
  }

  .buscar__filter-btn {
    font-size: 0.85rem;
    padding: 6px 12px;
  }

  .buscar__servicios {
    gap: 8px;
  }
}
</style>