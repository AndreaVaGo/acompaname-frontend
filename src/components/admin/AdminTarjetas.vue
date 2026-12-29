<script setup>
import { PAGOS_ACTIVOS } from "@/utils/funcionesBeta";
import { computed } from "vue";
import { formatearEuros } from "@/utils/formatearEuros";

// Las cinco tarjetas de resumen de arriba del panel
const props = defineProps({
  estadisticas: { type: Object, required: true },
});

// El total de solicitudes es la suma de las cuatro clases de estado
const totalSolicitudes = computed(() => {
  return (
    props.estadisticas.solicitudesPendientes +
    props.estadisticas.solicitudesAceptadas +
    props.estadisticas.solicitudesCompletadas +
    props.estadisticas.solicitudesRechazadas
  );
});

// La media llega con punto (4.6) y se muestra con coma (4,6); sin valoraciones, un guion
const valoracion = computed(() => {
  if (props.estadisticas.valoracionMedia === null) {
    return "—";
  }
  return String(props.estadisticas.valoracionMedia).replace(".", ",");
});
</script>

<template>
  <section class="admin-tarjetas">
    <div class="admin-tarjetas__tarjeta admin-tarjetas__tarjeta--verde">
      <div class="admin-tarjetas__nombre">Familias</div>
      <div class="admin-tarjetas__numero">{{ estadisticas.totalFamilias }}</div>
    </div>

    <div class="admin-tarjetas__tarjeta admin-tarjetas__tarjeta--coral">
      <div class="admin-tarjetas__nombre">Personas cuidadoras</div>
      <div class="admin-tarjetas__numero">{{ estadisticas.totalCuidadores }}</div>
      <div class="admin-tarjetas__detalle">
        {{ estadisticas.cuidadoresDisponibles }} disponibles ahora
      </div>
    </div>

    <div class="admin-tarjetas__tarjeta admin-tarjetas__tarjeta--azul">
      <div class="admin-tarjetas__nombre">Solicitudes</div>
      <div class="admin-tarjetas__numero">{{ totalSolicitudes }}</div>
    </div>

    <div v-if="PAGOS_ACTIVOS" class="admin-tarjetas__tarjeta admin-tarjetas__tarjeta--verde">
      <div class="admin-tarjetas__nombre">Ingresos cobrados</div>
      <div class="admin-tarjetas__numero">
        {{ formatearEuros(estadisticas.ingresosCobrados) }}
      </div>
    </div>

    <div class="admin-tarjetas__tarjeta admin-tarjetas__tarjeta--coral">
      <div class="admin-tarjetas__nombre">Valoración media</div>
      <div class="admin-tarjetas__numero">
        {{ valoracion }}
        <span v-if="estadisticas.valoracionMedia !== null" class="admin-tarjetas__sobre">
          / 5
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.admin-tarjetas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--gap-md);
}

.admin-tarjetas__tarjeta {
  flex: 1 1 200px;
  /* Tarjeta blanca lisa con borde fino: el protagonista es el número */
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 20px 22px;
}

/* Fondos suaves que se alternan: azul claro y ocre claro, como en el prototipo */
.admin-tarjetas__tarjeta--verde,
.admin-tarjetas__tarjeta--azul {
  background-color: var(--color-info-bg);
  border-color: color-mix(in srgb, var(--color-accent-dark) 18%, var(--color-white));
}

.admin-tarjetas__tarjeta--coral {
  background-color: var(--color-accent-bg);
  border-color: color-mix(in srgb, var(--color-accent) 45%, var(--color-white));
}

.admin-tarjetas__nombre {
  font-size: 0.9rem;
  font-weight: bold;
  color: var(--color-text-muted);
}

.admin-tarjetas__numero {
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-accent-dark);
  margin-top: 6px;
}

.admin-tarjetas__sobre {
  font-size: 1rem;
  font-weight: normal;
  color: var(--color-text-muted);
}

.admin-tarjetas__detalle {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-top: 2px;
}
</style>