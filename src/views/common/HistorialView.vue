<script setup>
import { ref, onMounted } from "vue";
import { RouterLink } from "vue-router";
import SolicitudRepository from "@/repositories/SolicitudRepository";
import ValoracionRepository from "@/repositories/ValoracionRepository";
import EtiquetaCuidado from "@/components/EtiquetaCuidado.vue";
import {
  nombresDePersonas,
  detalleDePersonas,
  hayVariasPersonas,
  textoGrupos,
  hayVariosGrupos,
} from "@/utils/personasSolicitud";
import { formatearMomento } from "@/utils/formatearHora";
import { mensajeDeError } from "@/utils/mensajeDeError";
const solicitudRepository = new SolicitudRepository();
const valoracionRepository = new ValoracionRepository();
const historial = ref([]);
const error = ref("");

onMounted(async () => {
  try {
    const todas = await solicitudRepository.getMisSolicitudes();
    const valoraciones = await valoracionRepository.getAll();
    const idsValorados = valoraciones.map((v) => v.solicitudId);

    historial.value = todas
      .filter((s) => s.estado === "COMPLETADA" || s.estado === "RECHAZADA")
      .map((s) => ({
        id: s.id,
        nombre: s.cuidadorNombre,
        paciente: nombresDePersonas(s),
        edad: s.edadPaciente,
        varias: hayVariasPersonas(s),
        detallePersonas: detalleDePersonas(s),
        grupoEdad: s.grupoEdad,
        gruposTexto: textoGrupos(s),
        variosGrupos: hayVariosGrupos(s),
        tipoCuidado: s.tipoCuidado,
        fechaInicio: s.fechaCuidado,
        fechaFin: s.fechaFin,
        horaInicio: s.horaInicio,
        horaFin: s.horaFin,
        necesidades: s.necesidades || [],
        notas: s.notas,
        direccion: s.direccion,
        estado: s.estado.toLowerCase(),
        valorada: idsValorados.includes(s.id),
      }));
  } catch (err) {
    error.value = mensajeDeError(err, "No se pudo cargar tu historial.");
  }
});

function textoEstado(estado) {
  if (estado === "completada") return "Completada";
  if (estado === "rechazada") return "Rechazada";
  return "Pendiente";
}
</script>

<template>
  <div class="historial">
    <header class="historial__header">
      <h1>Historial de solicitudes</h1>
      <p>El estado final de cada acompañamiento que has gestionado.</p>
    </header>

    <p role="alert" v-if="error" class="historial__error">{{ error }}</p>

    <div class="historial__grid" v-if="historial.length">
      <div
        class="historial__card"
        :class="'historial__card--' + item.estado"
        v-for="item in historial"
        :key="item.id"
      >
        <div class="historial__card-top">
          <h3>{{ item.nombre }}</h3>
          <span
            class="historial__estado"
            :class="'historial__estado--' + item.estado"
          >
            {{ textoEstado(item.estado) }}
          </span>
        </div>

        <p class="historial__paciente" v-if="item.varias">
          {{ item.detallePersonas }}
        </p>
        <p class="historial__paciente" v-else>
          {{ item.paciente }} · {{ item.edad }} años
        </p>

        <div class="historial__necesidades" v-if="item.necesidades.length > 0">
          <EtiquetaCuidado
            class="historial__necesidad"
            v-for="codigo in item.necesidades"
            :key="codigo"
            :codigo="codigo"
            tipo="necesidad"
          />
        </div>

        <ul class="historial__detalles">
          <li class="historial__tipo">
            {{ item.tipoCuidado }}
          </li>
          <li v-if="item.gruposTexto" class="historial__grupo">
            <strong>{{
              item.variosGrupos ? "Grupos de edad:" : "Grupo de edad:"
            }}</strong>
            {{ item.gruposTexto }}
          </li>
          <li>
            <strong>Inicio:</strong>
            {{ formatearMomento(item.fechaInicio, item.horaInicio) }}
          </li>
          <li v-if="item.fechaFin || item.horaFin">
            <strong>Fin:</strong>
            {{ formatearMomento(item.fechaFin || item.fechaInicio, item.horaFin) }}
          </li>
          <li
            v-if="item.direccion && item.estado === 'completada'"
            class="historial__lugar"
          >
            <strong class="historial__direccion">{{ item.direccion }}</strong>
          </li>
          <li v-if="item.notas">{{ item.notas }}</li>
        </ul>

        <div class="historial__footer" v-if="item.estado === 'completada'">
          <span v-if="item.valorada" class="historial__valorado"
            >Valoración enviada ✓</span
          >
          <RouterLink
            v-else
            :to="`/valorar/${item.id}`"
            class="btn btn--primary"
            >Dejar valoración
          </RouterLink>
        </div>
      </div>
    </div>

    <p class="historial__empty" v-else-if="!error">
      Aún no tienes solicitudes en tu historial.
    </p>
  </div>
</template>

<style scoped>
.historial {
  min-height: 100vh;
  font-family: var(--font-base);
  color: var(--color-text);
  padding: var(--gap-lg) 60px;
  max-width: 1200px;
  margin: 0 auto;
}

.historial__header {
  & h1 {
    font-family: var(--font-display);
    color: var(--color-accent-dark);
    font-size: 2.6rem;
    line-height: 1.1;
    margin-bottom: 8px;
  }

  & p {
    color: var(--color-text-muted);
    margin-bottom: 24px;
  }
}

.historial__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  /* El espacio entre filas lo pone cada tarjeta con su margen inferior (ver más abajo) */
  column-gap: var(--gap-md);
  row-gap: 0;
}

/* Tarjeta blanca lisa, como en el prototipo */
.historial__card {
  display: flex;
  flex-direction: column;
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-top: 5px solid var(--color-border);
  border-radius: 20px;
  padding: 22px 24px;
  margin-bottom: var(--gap-md);
}

/* El color de la línea de arriba cambia según el estado de la solicitud */
.historial__card--completada {
  border-top-color: var(--color-info);
}
.historial__card--rechazada {
  border-top-color: var(--color-border);
}

/* Las rechazadas se ven apagadas: ya no hay nada que hacer con ellas */
.historial__card--rechazada h3,
.historial__card--rechazada .historial__paciente {
  color: var(--color-text-muted);
}

.historial__card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;

  & h3 {
    margin: 0;
    font-family: var(--font-display);
    color: var(--color-accent-dark);
    font-size: 1.3rem;
  }
}

/* Etiqueta con el estado final */
.historial__estado {
  padding: 5px 14px;
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: bold;
  border: 1px solid currentColor;
}

.historial__estado--completada {
  background-color: var(--color-info-bg);
  color: var(--color-info);
}

.historial__estado--rechazada {
  background-color: var(--color-neutral-bg);
  color: var(--color-text-muted);
}

.historial__paciente {
  color: var(--color-text);
  font-weight: bold;
  margin-bottom: 14px;
}

/* Los datos van dentro de un recuadro gris azulado, como en las solicitudes */
.historial__detalles {
  list-style: none;
  padding: 12px 14px;
  margin: 0 0 20px;
  font-size: 0.9rem;
  color: var(--color-text);
  background-color: var(--color-soft-bg);
  border-radius: var(--radius-input);

  & li {
    margin-bottom: 6px;
    overflow-wrap: anywhere;
  }

  & li:last-child {
    margin-bottom: 0;
  }
}

/* La dirección va en crema ocre para distinguirse de los datos del servicio */
.historial__lugar {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-input);
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
}

/* El tipo de cuidado llega en minúsculas del servidor; así sale con la primera en mayúscula */
.historial__tipo {
  font-weight: bold;
  text-transform: capitalize;
}

.historial__footer {
  margin-top: auto;
  border-top: 1px solid var(--color-border);
  padding-top: 16px;

  /* "Dejar valoración" es un enlace con forma de botón: sin subrayado, y en bloque
     para que su relleno empuje y no quede pegado a la línea de arriba */
  & .btn {
    display: inline-block;
    text-decoration: none;
  }

  /* Valorar es lo que queda por hacer: va en ocre, el color de "pendiente" */
  & .btn--primary {
    background-color: var(--color-accent);
    color: var(--color-text);
  }
}

.historial__valorado {
  color: var(--color-accent-dark);
  font-weight: bold;
  font-size: 0.9rem;
}

/* Alineación: las tarjetas de una misma fila comparten las alturas de cada parte
   (título, etiquetas, recuadro de datos y pie). Si una tarjeta tiene menos etiquetas,
   queda un hueco y el recuadro de datos empieza y acaba a la misma altura que el de al lado.
   Se usa una sub-rejilla de 5 filas; los navegadores antiguos mantienen la columna normal. */
@supports (grid-template-rows: subgrid) {
  .historial__card {
    display: grid;
    grid-row: span 5;
    grid-template-rows: subgrid;
    row-gap: 0;
  }

  .historial__card-top {
    grid-row: 1;
  }
  .historial__paciente {
    grid-row: 2;
  }
  .historial__necesidades {
    grid-row: 3;
    /* Las etiquetas se quedan arriba con su tamaño; el espacio que sobra queda en blanco */
    align-content: flex-start;
  }
  .historial__detalles {
    grid-row: 4;
  }
  .historial__footer {
    grid-row: 5;
    align-self: end;
  }
}

.historial__error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error);
  font-size: 0.9rem;
  padding: 10px 14px;
  border-radius: var(--radius-input);
}

.historial__empty {
  text-align: center;
  color: var(--color-text-muted);
  margin-top: 40px;
}

.historial__necesidades {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.historial__necesidad {
  padding: 4px 12px;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .historial {
    padding: 24px 20px;
  }

  .historial__grid {
    grid-template-columns: 1fr;
  }
}
</style>