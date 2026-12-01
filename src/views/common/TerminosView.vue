<script setup>
import { EMAIL_CONTACTO } from "@/utils/contacto";
import { RouterLink } from "vue-router";
import {
  PORCENTAJE_TARIFA_SERVICIO,
  TARIFA_EJEMPLO,
} from "@/utils/tarifaDeServicio";
import { formatearEuros } from "@/utils/formatearEuros";

// Mismo contacto que en el aviso legal (de demostración)
const emailContacto = EMAIL_CONTACTO;

// Ejemplo del desglose: tarifa de la persona cuidadora + tarifa de servicio = total que paga la familia
const porcentaje = PORCENTAJE_TARIFA_SERVICIO;
const ejemploTarifa = formatearEuros(TARIFA_EJEMPLO);
const ejemploServicio = formatearEuros((TARIFA_EJEMPLO * porcentaje) / 100);
const ejemploTotal = formatearEuros(TARIFA_EJEMPLO + (TARIFA_EJEMPLO * porcentaje) / 100);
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
        formativo y de demostración, desarrollado como proyecto final de un
        bootcamp de desarrollo web: no presta un servicio comercial real.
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
          fijan su tarifa y su disponibilidad, y son responsables de su
          situación laboral y fiscal, de sus seguros y de cumplir la normativa
          que les corresponda.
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
      <h2>4. Solicitudes y pagos</h2>
      <p>
        Las familias pueden enviar solicitudes y las personas cuidadoras
        aceptarlas o rechazarlas. Una vez completado el cuidado, la familia
        realiza el pago desde la aplicación. En esta versión de demostración
        los pagos son <strong>simulados</strong>: no se cobra ningún dinero
        real.
      </p>
      <p>
        La tarifa por hora que fija cada persona cuidadora
        <strong>incluye su desplazamiento</strong>: no se cobra ningún
        importe aparte por ir al domicilio o al hospital.
      </p>
    </section>

    <section>
      <h2>5. Precio y tarifa de servicio</h2>
      <p>
        El precio de un cuidado se calcula con la tarifa por hora que fija la
        persona cuidadora, las horas del servicio y, si hay más de una persona
        a cuidar, el recargo por persona extra que esa persona cuidadora haya
        indicado.
      </p>
      <p>
        En esta versión de demostración
        <strong>no se cobra ninguna tarifa de servicio</strong>, porque los pagos
        son simulados. Cuando Acompáñame funcione con pagos reales, lo hará así:
      </p>
      <ul>
        <li>
          Acompáñame cobra a la familia una
          <strong>tarifa de servicio del {{ porcentaje }} %</strong> sobre la
          tarifa de la persona cuidadora. Es lo único que gana Acompáñame por
          cada servicio.
        </li>
        <li>
          La persona cuidadora recibe <strong>íntegra</strong> la tarifa que
          fijó.
        </li>
        <li>
          Antes de confirmar una solicitud se muestra el
          <strong>desglose</strong>: tarifa de la persona cuidadora, tarifa de
          servicio, impuestos que correspondan y total.
        </li>
        <li>
          La tarifa de servicio cubre el funcionamiento de la plataforma y los
          costes de procesar el pago.
        </li>
      </ul>
      <p>
        Ejemplo: si la persona cuidadora fija {{ ejemploTarifa }}, la familia
        paga {{ ejemploTotal }}, la persona cuidadora recibe
        {{ ejemploTarifa }} y Acompáñame recibe {{ ejemploServicio }}.
      </p>
      <p>
        Los pagos reales los procesará un proveedor de pagos autorizado:
        Acompáñame no guarda datos de tarjetas ni de cuentas bancarias.
      </p>
    </section>

    <section>
      <h2>6. Cancelaciones, reembolsos y facturas</h2>
      <p>
        En la versión de demostración no hay cobros, así que tampoco hay
        reembolsos.
      </p>
      <p>
        Con pagos reales, las condiciones de cancelación y de reembolso se
        mostrarán antes de confirmar una solicitud y, en cualquier caso, se
        respetarán los derechos que la ley reconoce a las personas
        consumidoras, como el derecho de desistimiento en los contratos a
        distancia.
      </p>
      <p>
        La persona cuidadora es quien factura su servicio a la familia.
        Acompáñame factura únicamente su tarifa de servicio.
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
        Al ser un proyecto de demostración, no garantizamos que el servicio esté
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
        quieres dejar de usar Acompáñame o que borremos tus datos, escríbenos a
        <a :href="`mailto:${emailContacto}`">{{ emailContacto }}</a
        >.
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
