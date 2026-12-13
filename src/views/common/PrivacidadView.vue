<script setup>
import EnlaceContacto from "@/components/EnlaceContacto.vue";
// Datos de la responsable: proyecto personal, sin actividad económica
const titular = "Andrea Vallina González";
</script>

<template>
  <div class="pantalla">
    <div class="legal tarjeta-cristal">
    <h1>Política de privacidad</h1>
    <p class="legal__fecha">Última actualización: diciembre de 2026</p>

    <p class="legal__aviso">
      Acompáñame es un proyecto personal en fase beta pública y gratuita, sin
      publicidad. Esta política explica cómo tratamos tus datos, conforme al
      Reglamento General de Protección de Datos (RGPD) y a la Ley Orgánica
      3/2018 (LOPDGDD).
    </p>

    <section>
      <h2>1. Responsable del tratamiento</h2>
      <p>
        {{ titular }}, como autora del proyecto. Contacto:
        <EnlaceContacto />
      </p>
      <p>
        Acompáñame actúa como intermediaria. La persona cuidadora que recibe una
        solicitud usa sus datos para prestar ese servicio y se compromete, en
        los términos de uso, a usarlos solo para eso, a mantenerlos en secreto
        y a no conservarlos cuando el servicio termine.
      </p>
    </section>

    <section>
      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li>
          <strong>Datos de la cuenta:</strong> nombre, correo electrónico,
          teléfono, contraseña (almacenada cifrada) y rol (familia o persona
          cuidadora). Al registrarte guardamos también la fecha y la versión de
          los términos y de la política que aceptaste.
        </li>
        <li>
          <strong>Datos del perfil de persona cuidadora:</strong> especialidad, años de
          experiencia, disponibilidad, servicios, descripción y, si la
          aporta, su foto.
        </li>
        <li>
          <strong>Datos de las solicitudes:</strong> edad de la persona a
          cuidar (no se pide su nombre), tipo de cuidado, ayuda que necesita
          (tareas como compañía o ayuda en las comidas), fechas y
          dirección del domicilio u hospital.
        </li>
        <li>
          <strong>Valoraciones:</strong> puntuación, comentario y fecha.
        </li>
        <li>
          <strong>Mensajes:</strong> los mensajes que escribes en el chat de
          una solicitud, con su fecha.
        </li>
        <li>
          <strong>Sugerencias:</strong> el texto que nos envías y su fecha.
        </li>
        <li>
          <strong>Verificaciones de la persona cuidadora:</strong> el tipo de
          dato verificado (por ejemplo, una titulación), la referencia que
          aporta y el resultado de la revisión.
        </li>
        <li>
          <strong>Disponibilidad y calendario externo:</strong> las horas en que
          la persona cuidadora no está disponible y, si vincula un calendario
          externo, su dirección secreta, que se guarda cifrada y solo se usa
          para marcar esas horas como ocupadas.
        </li>
        <li>
          <strong>Fichajes del servicio:</strong> la hora a la que la persona
          cuidadora indica que empieza y que termina el servicio y, solo si está
          activada la comprobación del lugar, si en ese momento estaba cerca de
          la dirección del servicio. <strong>No guardamos coordenadas ni
          recorridos.</strong>
        </li>
        <li>
          <strong>Datos técnicos de seguridad:</strong> la dirección IP desde la
          que se intenta iniciar sesión sin éxito, para detectar abusos.
        </li>
      </ul>
      <p>
        Acompáñame es solo para personas mayores de 18 años: no recogemos datos
        de menores como usuarios.
      </p>
      <p>
        El tipo de cuidado, la ayuda que necesita, la edad y el lugar (por
        ejemplo, un hospital) pueden revelar información sobre la salud de la persona cuidada, que el RGPD
        considera una categoría especial de datos. Por eso, para enviar una solicitud tienes que marcar una casilla
        de consentimiento explícito, que nunca viene marcada de inicio. Guardamos
        la fecha en que la marcaste y la versión del texto que aceptaste, y solo
        pedimos los datos necesarios: no hay ningún campo de texto libre para
        escribir diagnósticos u otra información de salud.
      </p>
    </section>

    <section>
      <h2>3. Para qué los usamos</h2>
      <p>
        Para gestionar tu cuenta, permitir que las familias encuentren
        personas cuidadoras y soliciten servicios, que las personas cuidadoras
        gestionen esas solicitudes, publicar las valoraciones de los
        servicios, dejar constancia de la hora de inicio y de fin de cada servicio,
        permitir el chat entre las dos partes de una solicitud, revisar las
        verificaciones de las personas cuidadoras y recoger tus sugerencias.
      </p>
    </section>

    <section>
      <h2>4. Con quién se comparten</h2>
      <ul>
        <li>
          La <strong>familia</strong> ve el perfil público de la persona cuidadora, y la
          <strong>persona cuidadora</strong> elegida ve los datos de las solicitudes que
          recibe.
        </li>
        <li>
          Los <strong>mensajes</strong> de una solicitud los ven solo la familia
          y la persona cuidadora de esa solicitud.
        </li>
        <li>
          El equipo administrador de Acompáñame puede revisar las
          <strong>verificaciones</strong> y leer las <strong>sugerencias</strong>.
        </li>
        <li>
          Las <strong>valoraciones</strong> son públicas en el perfil de la
          persona cuidadora y muestran solo la puntuación, el comentario y la fecha, sin
          datos de la familia.
        </li>
        <li>
          Los <strong>fichajes</strong> de una solicitud (las horas y, si procede,
          si la persona cuidadora estaba en el lugar) los ven la familia y la
          persona cuidadora de esa solicitud, y nadie más.
        </li>
        <li>
          Si se activa la <strong>comprobación del lugar</strong>, el navegador
          te pide tu ubicación solo en el momento de fichar (puedes decir que no
          y se guarda solo la hora). Para calcular la distancia, la dirección del
          servicio se envía al servicio de mapas Nominatim (OpenStreetMap). La
          ubicación se compara con esa dirección y se descarta: no se almacena.
        </li>
        <li>
          En el registro y en el inicio de sesión usamos
          <strong>Cloudflare Turnstile</strong> para comprobar que eres una
          persona y no un programa automático. Para ello tu navegador carga un
          script de Cloudflare, que recibe datos técnicos de tu navegador, como
          tu dirección IP.
        </li>
        <li>
          Cuando buscas personas cuidadoras cerca de un lugar (una ciudad o un
          código postal), ese lugar se envía a Nominatim (OpenStreetMap) para
          convertirlo en una ubicación. La petición la hace nuestro servidor, así
          que Nominatim no recibe los datos de tu cuenta.
        </li>
        <li>
          El enlace <strong>«Ver en el mapa»</strong> de una solicitud abre
          Google Maps con la dirección del servicio, solo cuando lo pulsas. A
          partir de ahí, Google trata esa dirección según su propia política de
          privacidad.
        </li>
        <li>
          Los <strong>mensajes del chat</strong> y los <strong>comentarios de las
          valoraciones</strong> son texto libre. Te pedimos que no escribas en
          ellos datos de salud (diagnósticos, informes, medicación) ni datos
          bancarios: para organizar el servicio basta con lo necesario. Los
          comentarios de las valoraciones son públicos.
        </li>
        <li>
          Fuera de eso, no cedemos datos a terceros ni los usamos para
          publicidad, salvo obligación legal. Para funcionar, la aplicación usa
          un proveedor de alojamiento y un servicio de envío de correo (para los
          códigos de acceso y la recuperación de la contraseña). Tratan tus
          datos solo por encargo nuestro y con un contrato que les obliga a
          protegerlos. Su nombre se indicará aquí cuando se publique la
          aplicación.
        </li>
      </ul>
    </section>

    <section>
      <h2>5. Cookies y almacenamiento</h2>
      <p>
        Esta aplicación <strong>no utiliza cookies propias</strong> ni
        herramientas de analítica o seguimiento. Solo guarda los datos de la
        sesión en el almacenamiento de sesión de tu navegador
        (<code>sessionStorage</code>), que se borra al cerrar la pestaña o al
        cerrar sesión.
      </p>
      <p>
        La comprobación de Cloudflare Turnstile del registro y del inicio de
        sesión es de un tercero y se rige por su propia política de privacidad.
      </p>
    </section>

    <section>
      <h2>6. Pagos</h2>
      <p>
        En la beta no hay pagos: Acompáñame es gratuita y no recoge datos
        bancarios ni de tarjetas.
      </p>
      <p>
        Si en el futuro se incorporan pagos, esta política se actualizará antes
        de activarlos, con el proveedor de pagos y los datos que reciba, y se
        pedirá de nuevo tu aceptación.
      </p>
    </section>

    <section>
      <h2>7. Cuánto tiempo los conservamos</h2>
      <p>
        Mientras tengas la cuenta. Cuando la eliminas, se borran o se anonimizan
        tus datos como se explica a continuación, y puedes pedir su supresión
        en cualquier momento.
      </p>
      <p>
        Si eliminas tu cuenta, se borran tus datos personales: nombre, correo,
        teléfono y, si eres persona cuidadora, tu foto y tu descripción. Las
        solicitudes, los pagos y los mensajes de los servicios en los que
        participaste se conservan asociados a una cuenta anónima, porque la otra
        persona los necesita para su historial.
      </p>
      <p>
        Si eres familia, además se borran los datos de la persona cuidada de
        tus solicitudes: su nombre, la dirección o el lugar del cuidado y las
        necesidades indicadas. Solo se conservan el tipo de cuidado, las
        fechas, el estado y la edad, para que la persona cuidadora mantenga su
        historial.
      </p>
      <p>
        Los registros técnicos con la dirección IP de los intentos fallidos de
        inicio de sesión se conservan durante 30 días.
      </p>
    </section>

    <section>
      <h2>8. Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de acceso, rectificación, supresión,
        oposición, limitación del tratamiento y portabilidad escribiendo a
        <EnlaceContacto />. También puedes presentar una reclamación ante la Agencia Española de
        Protección de Datos (<a
          href="https://www.aepd.es"
          target="_blank"
          rel="noopener noreferrer"
          >www.aepd.es</a
        >).
      </p>
      <p>
        Puedes retirar tu consentimiento en cualquier momento, eliminando tu
        cuenta o escribiéndonos, sin que afecte a lo que se hizo antes de
        retirarlo. Para cualquier duda o queja sobre tus datos, escríbenos al
        mismo contacto.
      </p>
      <p>
        Además, no hace falta que nos escribas para acceder a tus datos: desde
        «Cambiar contraseña», en la tarjeta «Tus datos», puedes descargar en
        un archivo todo lo que guardamos de ti (tu cuenta, tu perfil, tus
        solicitudes, pagos, valoraciones y los mensajes que has escrito). No
        incluye tu contraseña ni la dirección secreta de tu calendario
        externo.
      </p>
    </section>

    <section>
      <h2>9. Más información</h2>
      <p>
        Consulta también el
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

  & ul {
    padding-left: 20px;
  }

  & li {
    margin-bottom: 6px;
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

.legal__aviso {
  background-color: var(--color-accent-bg);
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .legal {
    margin: 16px;
    padding: 20px;
  }
}
</style>