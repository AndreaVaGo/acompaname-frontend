<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import { RouterLink } from "vue-router";
import CuidadorRepository from "@/repositories/CuidadorRepository";
import ValoracionRepository from "@/repositories/ValoracionRepository";
import VerificacionRepository from "@/repositories/VerificacionRepository";
import InsigniaVerificado from "@/components/InsigniaVerificado.vue";
import FotoCuidador from "@/components/FotoCuidador.vue";
import EtiquetaCuidado from "@/components/EtiquetaCuidado.vue";
import { codigoModalidad } from "@/utils/catalogoModalidades";
import { formatearFecha } from "@/utils/formatearFecha";
import { mensajeDeError } from "@/utils/mensajeDeError";
import { recargoAplicable } from "@/utils/estimacionImporte";
import { PAGOS_ACTIVOS } from "@/utils/funcionesBeta";

const route = useRoute();
const cuidadorId = route.params.id;
const authStore = useAuthStore();
const cuidadorRepository = new CuidadorRepository();
const valoracionRepository = new ValoracionRepository();

const cuidador = ref(null);

// Recargo por persona extra en porcentaje: el propio de la persona cuidadora o el de por defecto
const recargoMostrado = computed(() => {
  if (!cuidador.value) {
    return 0;
  }
  return Math.round(recargoAplicable(cuidador.value.recargoPersonaExtra) * 100);
});
const cargando = ref(true);
const error = ref("");

const verificacionRepository = new VerificacionRepository();
// Qué tiene verificado esta persona (null mientras no se sabe o si no tiene nada)
const verificado = ref(null);

const valoraciones = ref([]);
const mostrarValoraciones = ref(false);
const cargandoValoraciones = ref(false);
const errorValoraciones = ref("");

onMounted(async () => {
  try {
    cuidador.value = await cuidadorRepository.getById(cuidadorId);
    // Si llegan desde el enlace de las tarjetas (?valoraciones=1), se abre la lista.
    // Si no, se cargan igualmente para pintar las barras de «Valoraciones»
    if (route.query.valoraciones) {
      abrirValoraciones();
    } else if (cuidador.value.numValoraciones > 0) {
      cargarValoraciones();
    }
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudo cargar el perfil de la persona cuidadora.");
  } finally {
    cargando.value = false;
  }
  cargarVerificado();
});

// La insignia es un extra: si no se puede pedir, el perfil se ve igual sin ella
async function cargarVerificado() {
  if (!cuidador.value) {
    return;
  }
  try {
    const lista = await verificacionRepository.getPublicas();
    verificado.value = lista.find((fila) => fila.cuidadorId === cuidador.value.id) || null;
  } catch {
    verificado.value = null;
  }
}

// Ya se han traído las valoraciones (si falló, al abrir la lista se vuelve a intentar)
const valoracionesCargadas = ref(false);

async function cargarValoraciones() {
  cargandoValoraciones.value = true;
  errorValoraciones.value = "";
  try {
    valoraciones.value = await valoracionRepository.getPorCuidador(cuidadorId);
    valoracionesCargadas.value = true;
  } catch (err) {
    errorValoraciones.value = mensajeDeError(err, "No se pudieron cargar las valoraciones.");
  } finally {
    cargandoValoraciones.value = false;
  }
}

async function abrirValoraciones() {
  mostrarValoraciones.value = true;
  if (!valoracionesCargadas.value && !cargandoValoraciones.value) {
    await cargarValoraciones();
  }
}

// Las barras de «Valoraciones»: cuántas hay de cada número de estrellas
const barras = computed(() => {
  const total = valoraciones.value.length;
  return [5, 4, 3, 2, 1].map((estrellasDeLaFila) => {
    const cantidad = valoraciones.value.filter((v) => v.puntuacion === estrellasDeLaFila).length;
    return {
      estrellas: estrellasDeLaFila,
      nombre: estrellasDeLaFila === 1 ? "1 estrella" : estrellasDeLaFila + " estrellas",
      cantidad,
      ancho: total === 0 ? "0%" : Math.round((cantidad / total) * 100) + "%",
    };
  });
});

// El primer nombre, para «¿Os viene bien con María?» y «Pedir a María»
const primerNombre = computed(() => (cuidador.value ? cuidador.value.usuarioNombre.trim().split(" ")[0] : ""));

function cerrarValoraciones() {
  mostrarValoraciones.value = false;
}

function estrellas(puntuacion) {
  return "★".repeat(puntuacion);
}
</script>

<template>
  <div class="perfil" v-if="cuidador">
    <RouterLink to="/buscar" class="perfil__back">← Volver a la búsqueda</RouterLink>

    <section class="perfil__cabecera">
      <FotoCuidador :foto="cuidador.foto" :nombre="cuidador.usuarioNombre" :tamano="112" />
      <div class="perfil__cabecera-datos">
        <h1>{{ cuidador.usuarioNombre }}</h1>
        <p class="perfil__valoracion">
          <template v-if="cuidador.ciudad">{{ cuidador.ciudad }} · </template>
          <template v-if="cuidador.valoracionMedia">
            <button type="button" class="perfil__valoracion-boton" @click="abrirValoraciones">
              <span aria-hidden="true">★ </span>
              <span class="perfil__valoracion-texto"
                >{{ cuidador.valoracionMedia }} ({{ cuidador.numValoraciones }}
                {{ cuidador.numValoraciones === 1 ? "valoración" : "valoraciones" }})</span
              >
            </button>
          </template>
          <template v-else>Sin valoraciones todavía</template>
        </p>
        <div class="perfil__chips">
          <span class="perfil__chip" :class="{ 'perfil__chip--disponible': cuidador.disponibleAhora }">
            {{ cuidador.disponibleAhora ? "Disponible ahora" : "No disponible ahora" }}
          </span>
          <InsigniaVerificado
            v-if="verificado"
            :titulacion="verificado.titulacionVerificada"
            :antecedentes="verificado.antecedentesVerificados"
          />
        </div>
      </div>
    </section>

    <div class="perfil__main">
      <div class="perfil__principal">
        <section class="perfil__tarjeta">
          <h2>Cómo me gusta acompañar</h2>
          <p class="perfil__frase">{{ cuidador.especialidad }}</p>
          <p class="perfil__bio">{{ cuidador.bio }}</p>
          <div class="perfil__etiquetas" data-testid="perfil-etiquetas">
            <EtiquetaCuidado tipo="modalidad" :codigo="codigoModalidad(cuidador.tipoCuidado)" />
            <EtiquetaCuidado v-if="cuidador.tieneVehiculo" tipo="extra" codigo="vehiculo" />
          </div>
        </section>

        <section class="perfil__tarjeta">
          <h2>Experiencia y ayuda</h2>
          <p class="perfil__experiencia">
            <strong>Experiencia:</strong> {{ cuidador.anosExperiencia }} años
          </p>

          <div class="perfil__atiende" v-if="cuidador.gruposEdad && cuidador.gruposEdad.length > 0">
            <h3>Atiende a</h3>
            <div class="perfil__etiquetas">
              <EtiquetaCuidado
                v-for="codigo in cuidador.gruposEdad"
                :key="codigo"
                tipo="grupo"
                :codigo="codigo"
              />
            </div>
          </div>

          <div
            class="perfil__formacion"
            v-if="(cuidador.titulaciones && cuidador.titulaciones.length > 0) || cuidador.otrasTitulaciones"
          >
            <h3>Formación</h3>
            <div class="perfil__servicios-lista">
              <EtiquetaCuidado
                class="perfil__servicio"
                v-for="codigo in cuidador.titulaciones || []"
                :key="codigo"
                :codigo="codigo"
                tipo="titulacion"
              />
              <span class="perfil__servicio" v-if="cuidador.otrasTitulaciones">
                {{ cuidador.otrasTitulaciones }}
              </span>
            </div>
          </div>

          <div class="perfil__servicios" v-if="cuidador.servicios && cuidador.servicios.length > 0">
            <h3>Tareas en las que ayuda</h3>
            <div class="perfil__servicios-lista">
              <EtiquetaCuidado
                class="perfil__servicio"
                v-for="codigo in cuidador.servicios"
                :key="codigo"
                :codigo="codigo"
                tipo="necesidad"
              />
            </div>
          </div>
        </section>

        <section class="perfil__tarjeta perfil__resumen" v-if="valoraciones.length > 0">
          <h2>Valoraciones</h2>
          <ul class="perfil__barras">
            <li v-for="fila in barras" :key="fila.estrellas">
              <span class="perfil__barras-nombre">{{ fila.nombre }}</span>
              <span class="perfil__barras-pista" aria-hidden="true">
                <span class="perfil__barras-relleno" :style="{ width: fila.ancho }"></span>
              </span>
              <span class="perfil__barras-n">{{ fila.cantidad }}</span>
            </li>
          </ul>
        </section>
      </div>

      <aside class="perfil__sidebar" aria-label="Pedir un servicio">
        <h2>¿Os viene bien con {{ primerNombre }}?</h2>
        <p>
          Son tres pasos y menos de dos minutos. Nada se confirma hasta que la persona cuidadora
          acepte, y podéis cambiar los detalles hablando después.
        </p>
        <template v-if="PAGOS_ACTIVOS">
          <p class="perfil__precio">{{ cuidador.tarifaHora }} €<span>/hora</span></p>
          <!-- Cuánto se suma por cada persona extra que reciba el cuidado -->
          <p class="perfil__recargo" data-testid="recargo-persona-extra">
            +{{ recargoMostrado }} % por cada persona extra
          </p>
          <!-- La tarifa ya incluye el desplazamiento: no se cobra aparte -->
          <p class="perfil__recargo" data-testid="desplazamiento-incluido">
            La tarifa incluye el desplazamiento
          </p>
        </template>
        <RouterLink
          v-if="authStore.rol === 'FAMILIA'"
          :to="`/solicitar/${cuidadorId}`"
          class="perfil__solicitar"
        >
          Pedir a {{ primerNombre }}
        </RouterLink>
        <RouterLink v-if="!authStore.estaAutenticado" to="/login" class="perfil__solicitar">
          Inicia sesión para solicitar
        </RouterLink>
        <p class="perfil__nota">
          {{ PAGOS_ACTIVOS ? "Sin compromiso: la persona cuidadora acepta o rechaza la solicitud." : "Gratis durante la beta." }}
        </p>
      </aside>
    </div>

    <div
      class="perfil__fondo"
      v-if="mostrarValoraciones"
      @click.self="cerrarValoraciones"
    >
      <div class="perfil__modal">
        <button
          type="button"
          class="perfil__cerrar"
          aria-label="Cerrar"
          @click="cerrarValoraciones"
        >
          ✕
        </button>
        <h2>Valoraciones de {{ cuidador.usuarioNombre }}</h2>

        <p v-if="cargandoValoraciones">Cargando valoraciones...</p>
        <p role="alert" v-else-if="errorValoraciones" class="perfil__error">
          {{ errorValoraciones }}
        </p>
        <p v-else-if="valoraciones.length === 0">
          Todavía no hay valoraciones.
        </p>
        <div v-else class="perfil__resenas">
          <article
            class="perfil__resena"
            v-for="(valoracion, indice) in valoraciones"
            :key="indice"
          >
            <div class="perfil__resena-top">
              <span class="perfil__resena-estrellas">{{
                estrellas(valoracion.puntuacion)
              }}</span>
              <span class="perfil__resena-fecha">{{
                formatearFecha(valoracion.fecha)
              }}</span>
            </div>
          </article>
        </div>

        <button
          type="button"
          class="btn btn--secondary"
          @click="cerrarValoraciones"
        >
          Cerrar
        </button>
      </div>
    </div>
  </div>
  <p v-else-if="error">{{ error }}</p>
  <p v-else>Cargando...</p>
</template>

<style scoped>
.perfil {
  font-family: var(--font-base);
  color: var(--color-text);
  padding: 28px 40px 56px;
  max-width: 1160px;
  margin: 0 auto;
}

.perfil__back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--color-accent-dark);
  font-weight: bold;
  text-decoration: none;
}

/* Cabecera: foto grande, nombre, ciudad con valoración y etiquetas */
.perfil__cabecera {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
  margin: 8px 0 28px;
}

.perfil__cabecera-datos {
  flex: 1 1 320px;
  min-width: 0;

  & h1 {
    margin: 0 0 8px;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(2.2rem, 5vw, 2.9rem);
    line-height: 1.1;
  }
}

.perfil__valoracion {
  margin: 0 0 12px;
  font-size: 1.15rem;
  color: var(--color-text-muted);
}

.perfil__valoracion-boton {
  padding: 0;
  background: none;
  border: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

/* Solo el texto va subrayado, la estrella no */
.perfil__valoracion-texto {
  text-decoration: underline;
}

.perfil__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.perfil__chip {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  background-color: #dce8ee;
  font-size: 0.95rem;
  font-weight: bold;
}

/* «Disponible» es la etiqueta que destaca, en ocre */
.perfil__chip--disponible {
  background-color: var(--color-accent);
  color: var(--color-text);
}

/* Dos columnas: las tarjetas a la izquierda y la caja azul a la derecha */
.perfil__main {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
}

.perfil__principal {
  flex: 999 1 540px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.perfil__tarjeta {
  padding: 26px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;

  & h2 {
    margin: 0 0 10px;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: 1.75rem;
  }

  & h3 {
    margin: 20px 0 10px;
    font-size: 1rem;
  }
}

.perfil__frase {
  margin: 0 0 16px;
  font-family: var(--font-display);
  font-size: 1.4rem;
  line-height: 1.4;
  color: var(--color-accent-dark);
}

.perfil__bio {
  margin: 0 0 18px;
  font-size: 1.05rem;
  line-height: 1.6;
}

.perfil__experiencia {
  margin: 0;
}

.perfil__servicios-lista,
.perfil__etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.perfil__servicio {
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  font-size: 0.85rem;
}

/* Las etiquetas alternan coral, verde y azul, igual que en las solicitudes */
.perfil__servicio:nth-child(3n + 2) {
  background-color: var(--color-secondary-bg);
  color: var(--color-secondary);
}

.perfil__servicio:nth-child(3n + 3) {
  background-color: var(--color-info-bg);
  color: var(--color-info);
}

/* Barras de valoraciones: cuántas personas han puesto cada número de estrellas */
.perfil__barras {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;

  & li {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.perfil__barras-nombre {
  flex: none;
  width: 84px;
}

.perfil__barras-pista {
  flex: 1;
  height: 12px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background-color: #dce8ee;
}

.perfil__barras-relleno {
  display: block;
  height: 100%;
  background-color: var(--color-accent-dark);
}

.perfil__barras-n {
  flex: none;
  width: 40px;
  text-align: right;
  font-weight: bold;
}

/* La caja azul para pedir el servicio */
.perfil__sidebar {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 28px;
  background-color: var(--color-accent-dark);
  color: var(--color-white);
  border-radius: 24px;

  & h2 {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: 1.9rem;
    line-height: 1.15;
  }

  & p {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.55;
  }
}

.perfil__precio {
  font-size: 2.2rem;
  font-weight: bold;

  & span {
    font-size: 1rem;
    font-weight: normal;
  }
}

/* Etiquetas bajo el precio: se ven a primera vista */
.perfil__recargo {
  align-self: flex-start;
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  background-color: var(--color-white);
  color: var(--color-accent-dark);
  font-size: 1rem;
  font-weight: bold;
}

.perfil__solicitar {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  border-radius: 14px;
  background-color: var(--color-accent);
  color: var(--color-text);
  font-weight: bold;
  font-size: 1.1rem;
  text-decoration: none;
}

.perfil__sidebar .perfil__nota {
  font-size: 0.95rem;
}

/* Ventana con la lista de valoraciones */
.perfil__fondo {
  position: fixed;
  inset: 0;
  background-color: var(--color-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
}

.perfil__modal {
  position: relative;
  background-color: var(--color-white);
  border-radius: var(--radius-card);
  padding: 28px;
  box-shadow: var(--shadow-card);
  width: 100%;
  max-width: 560px;
  max-height: 85vh;
  overflow-y: auto;

  & h2 {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 1.2rem;
  }
}

.perfil__cerrar {
  position: absolute;
  top: 12px;
  right: 12px;
  background: none;
  border: none;
  font-size: 1.1rem;
  color: var(--color-text-muted);
  cursor: pointer;
}

.perfil__error {
  color: var(--color-error);
}

.perfil__resenas {
  margin-bottom: 16px;
}

.perfil__resena {
  background-color: var(--color-bg);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.perfil__resena-top {
  display: flex;
  justify-content: space-between;
}

.perfil__resena-fecha {
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.perfil__resena-estrellas {
  margin: 0;
  color: var(--color-accent-dark);
}

@media (max-width: 768px) {
  .perfil {
    padding: 20px;
  }

  .perfil__tarjeta,
  .perfil__sidebar {
    padding: 20px;
  }
}
</style>
