<script setup>
import { RouterLink } from "vue-router";
import EnlaceContacto from "@/components/EnlaceContacto.vue";
</script>

<template>
  <div class="pantalla">
    <div class="legal tarjeta-cristal">
    <h1>Términos y condiciones de uso</h1>
    <p class="legal__fecha">Última actualización: diciembre de 2026</p>

    <section>
      <h2>1. Qué es Acompáñame</h2>
      <p>
        Acompáñame es una aplicación web que pone en contacto a familias con
        personas cuidadoras, tanto en el hospital como en casa. Es un proyecto
        personal en fase beta pública, gratuito y sin publicidad, desarrollado
        por Andrea Vallina González a partir de un proyecto final de bootcamp
        de desarrollo web.
      </p>
      <p>
        Acompáñame actúa únicamente como <strong>intermediaria</strong>: no
        presta los cuidados ni emplea a quien los presta.
      </p>
    </section>

    <section>
      <h2>2. Tu cuenta</h2>
      <p>
        Para usar la aplicación hay que crear una cuenta como
        <strong>familia</strong> o como <strong>persona cuidadora</strong>. Te
        comprometes a dar datos verdaderos, a mantener tu contraseña en secreto
        y a avisarnos si crees que alguien más ha entrado en tu cuenta.
      </p>
      <p>
        Solo pueden crear una cuenta las personas mayores de 18 años: al
        registrarte confirmas que lo eres. Al crear tu cuenta marcas que
        aceptas estos términos y la política de privacidad, y guardamos la
        fecha y la versión de lo que aceptaste.
      </p>
    </section>

    <section>
      <h2>3. Qué hace la plataforma y qué no</h2>
      <p>
        Acompáñame facilita que las familias encuentren a personas cuidadoras y
        les envíen solicitudes. El acuerdo de cuidado se establece entre la
        familia y la persona cuidadora.
      </p>
      <ul>
        <li>
          Acompáñame <strong>no es la empleadora</strong> de las personas
          cuidadoras, no presta, dirige ni supervisa el cuidado y no garantiza
          su calidad, aunque ofrece valoraciones para ayudar a elegir.
        </li>
        <li>
          Las personas cuidadoras son <strong>profesionales independientes</strong>:
          deciden su disponibilidad y las tareas en las que ayudan, y son
          responsables de su situación laboral y fiscal, de sus seguros y de
          cumplir la normativa que les corresponda.
        </li>
        <li>
          Acompáñame <strong>no presta atención sanitaria</strong> ni es un
          servicio de urgencias. Si hay una emergencia, llama al 112.
        </li>
        <li>
          La marca de <strong>verificación</strong> de un perfil indica que el
          equipo de Acompáñame ha revisado el dato o el documento que se
          señala (por ejemplo, una titulación). No es una garantía sobre la
          conducta o la capacidad de la persona cuidadora ni sustituye a que la
          familia compruebe por sí misma si le conviene.
        </li>
      </ul>
    </section>

    <section>
      <h2>4. Solicitudes</h2>
      <p>
        Las familias pueden enviar solicitudes y las personas cuidadoras
        aceptarlas o rechazarlas. Una vez completado el cuidado, la familia
        puede valorarlo.
      </p>
      <p>
        Durante la beta, Acompáñame es <strong>gratuita</strong>: no hay pagos
        dentro de la aplicación y no se cobra ninguna cantidad. Acompáñame no
        gestiona dinero entre la familia y la persona cuidadora; cualquier
        acuerdo económico entre ellas se hace fuera de la aplicación, y
        Acompáñame no interviene en él ni responde de su cumplimiento.
      </p>
    </section>

    <section>
      <h2>5. Gratuidad de la beta</h2>
      <p>
        Acompáñame no cobra ninguna tarifa ni comisión por su uso durante la
        beta, y no incluye publicidad.
      </p>
      <p>
        Si en el futuro se incorporan pagos o tarifas, se avisará con
        antelación, se actualizarán estos términos y la política de privacidad
        y se pedirá de nuevo tu aceptación antes de aplicarlos.
      </p>
    </section>

    <section>
      <h2>6. Reembolsos y facturas</h2>
      <p>
        Como no hay cobros en la beta, Acompáñame no hace reembolsos ni emite
        facturas. Si una familia y una persona cuidadora acuerdan una
        compensación fuera de la aplicación, la facturación y las obligaciones
        fiscales que correspondan son cosa de ellas.
      </p>
    </section>

    <section>
      <h2>7. Uso adecuado</h2>
      <p>
        Está prohibido usar la aplicación para fines ilícitos, suplantar a otras
        personas, publicar contenido ofensivo o falso, o intentar acceder a
        datos que no son tuyos. Podremos suspender las cuentas que incumplan
        estas normas.
      </p>
      <p>
        Las personas cuidadoras se comprometen a usar los datos que reciben en
        una solicitud (como los de la persona a cuidar o la dirección) solo
        para ese servicio, a mantenerlos en secreto y a no conservarlos cuando
        el servicio termine.
      </p>
    </section>

    <section>
      <h2>8. Valoraciones</h2>
      <p>
        Las valoraciones deben reflejar una experiencia real y escribirse con
        respeto. Podremos retirar las que sean ofensivas o falsas.
      </p>
    </section>

    <section>
      <h2>9. Disponibilidad y responsabilidad</h2>
      <p>
        Al ser una beta gratuita, no garantizamos que el servicio esté
        siempre disponible ni que los datos mostrados sean exactos, y no nos
        hacemos responsables de los daños que pudieran derivarse de su uso.
      </p>
      <p>
        Acompáñame tampoco responde de lo que ocurra durante un servicio entre
        la familia y la persona cuidadora (daños, pérdidas o incumplimientos),
        salvo en lo que la ley no permita excluir.
      </p>
    </section>

    <section>
      <h2>10. Datos personales y baja</h2>
      <p>
        Cómo tratamos tus datos se explica en la
        <RouterLink to="/privacidad">política de privacidad</RouterLink>. Si
        tienes una duda, queja o reclamación, o quieres dejar de usar
        Acompáñame o que borremos tus datos, escríbenos a
        <EnlaceContacto />.
      </p>
    </section>

    <section>
      <h2>11. Cambios en estos términos</h2>
      <p>
        Podemos actualizar estos términos. La fecha de arriba indica cuándo se
        modificaron por última vez. Si sigues usando la aplicación después de un
        cambio, entendemos que lo aceptas.
      </p>
    </section>

    <section>
      <h2>12. Legislación aplicable</h2>
      <p>
        Estos términos se rigen por la legislación española. Consulta también el
        <RouterLink to="/aviso-legal">aviso legal</RouterLink>.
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
