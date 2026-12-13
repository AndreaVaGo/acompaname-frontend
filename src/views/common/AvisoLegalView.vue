<script setup>
import EnlaceContacto from "@/components/EnlaceContacto.vue";
// Datos de la titular: proyecto personal, sin actividad económica
const titular = "Andrea Vallina González";
</script>

<template>
  <div class="pantalla">
    <div class="legal tarjeta-cristal">
    <h1>Aviso legal</h1>
    <p class="legal__fecha">Última actualización: diciembre de 2026</p>

    <section>
      <h2>1. Datos identificativos</h2>
      <p>
        Por transparencia, y en línea con el artículo 10 de la Ley 34/2002, de
        Servicios de la Sociedad de la Información y de Comercio Electrónico
        (LSSI-CE), se informa de que este sitio web,
        <strong>Acompáñame</strong>, es un proyecto personal de {{ titular }}.
        No desarrolla ninguna actividad económica: es gratuito, no incluye
        publicidad y no se cobra por su uso. Nació como proyecto final del
        bootcamp de desarrollo web full stack de Factoría F5 Asturias y se
        ofrece ahora como beta pública.
      </p>
      <p>
        Contacto, dudas, quejas o reclamaciones: <EnlaceContacto />
      </p>
    </section>

    <section>
      <h2>2. Finalidad del sitio</h2>
      <p>
        Acompáñame es una aplicación web que conecta a familias con personas
        cuidadoras para el cuidado y el acompañamiento de personas adultas,
        mayores, enfermas o dependientes. Se ofrece como beta pública y
        gratuita: no se cobra por su uso, no hay pagos dentro de la aplicación
        y puede cambiar o tener errores mientras se mejora.
      </p>
      <p>
        Acompáñame actúa solo como intermediaria entre familias y personas
        cuidadoras, que son profesionales independientes: no es la empleadora
        de ninguna de ellas ni presta los cuidados.
      </p>
    </section>

    <section>
      <h2>3. Condiciones de uso</h2>
      <p>
        El acceso y uso de este sitio atribuye la condición de usuario e implica
        la aceptación de este aviso legal. El usuario se compromete a hacer un
        uso adecuado del sitio y a no emplearlo para fines ilícitos o que
        puedan dañar a terceros o al funcionamiento de la aplicación.
      </p>
      <p>
        El uso de Acompáñame está reservado a personas mayores de 18 años.
      </p>
    </section>

    <section>
      <h2>4. Propiedad intelectual</h2>
      <p>
        El código, el diseño y los contenidos de este sitio pertenecen a su
        titular, salvo que se indique lo contrario. Queda prohibida su
        reproducción o distribución con fines comerciales sin autorización
        previa.
      </p>
    </section>

    <section>
      <h2>5. Responsabilidad</h2>
      <p>
        Al ser una beta gratuita, la titular no garantiza la disponibilidad
        continua del sitio ni la exactitud de los datos que contiene, y no se
        hace responsable de los daños que pudieran derivarse de su uso, salvo
        en lo que la ley no permita excluir. Los perfiles y las valoraciones
        los publican las propias personas usuarias, que son responsables de su
        contenido.
      </p>
    </section>

    <section>
      <h2>6. Protección de datos</h2>
      <p>
        El tratamiento de los datos personales se explica en la
        <RouterLink to="/privacidad">política de privacidad</RouterLink>.
      </p>
    </section>

    <section>
      <h2>7. Legislación aplicable</h2>
      <p>
        Este aviso legal se rige por la legislación española. Para cualquier
        controversia, las partes se someterán a los juzgados y tribunales que
        correspondan conforme a la normativa vigente.
      </p>
    </section>
    </div>
  </div>
</template>

<style scoped>
/* El cristal, la sombra y la entrada vienen de la clase global tarjeta-cristal */
.legal {
  --borde-tarjeta: var(--color-accent);
  font-family: var(--font-base);
  color: var(--color-text);
  max-width: 800px;
  margin: var(--gap-lg) auto;
  padding: 32px;
  line-height: 1.6;

  & h1 {
    margin-bottom: 4px;
  }

  & h2 {
    margin-top: 24px;
    margin-bottom: 8px;
    font-size: 1.1rem;
    color: var(--color-accent-dark);
  }

  & a {
    color: var(--color-accent-dark);
  }
}

/* Es un texto largo para leer: la tarjeta no se levanta ni brilla al pasar el ratón */
.legal:hover {
  transform: none;
  box-shadow: var(--shadow-card);
}

.legal::after {
  display: none;
}

.legal__fecha {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .legal {
    margin: 16px;
    padding: 20px;
  }
}
</style>