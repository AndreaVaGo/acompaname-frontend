<script setup>
import { RouterLink } from "vue-router";
import LogoX from "./LogoX.vue";
</script>

<template>
  <footer class="footer">
    <div class="footer__content">
      <div class="footer__logo">
        <span class="footer__logo-icon">
          <LogoX />
        </span>
        <span class="footer__logo-text">Xuntinos</span>
      </div>

      <nav class="footer__enlaces">
        <RouterLink to="/aviso-legal" class="footer__enlace">
          Aviso legal
        </RouterLink>
        <RouterLink to="/privacidad" class="footer__enlace">
          Política de privacidad
        </RouterLink>
        <RouterLink to="/terminos" class="footer__enlace">
          Términos y condiciones
        </RouterLink>
      </nav>

      <div class="footer__derecha">
        <p class="footer__text">
          © 2026 Xuntinos ·
          <span data-testid="footer-autoria">Diseñada y desarrollada por Andrea Vallina González</span>
        </p>
      </div>
    </div>
    <p class="footer__aviso" data-testid="footer-demostracion">
      Proyecto de demostración: no introduzcas datos reales.
    </p>
  </footer>
</template>

<style scoped>
.footer {
  width: 100%;
  margin-top: auto;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-bg);
}

/* Tres columnas: la marca y el texto de la derecha miden lo que necesitan y los enlaces
   se centran en el espacio que queda entre los dos */
.footer__content {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 14px 40px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px 32px;
}

/* Solo la marca destaca; el resto del footer va en peso normal */
.footer__logo {
  justify-self: start;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: bold;
  font-size: 0.9rem;
  color: var(--color-text);
}

.footer__logo-icon {
  display: inline-flex;
}

.footer__logo-icon svg {
  width: 18px;
  height: 18px;
}

.footer__enlaces {
  justify-self: center;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 20px;
}

/* Cada enlace va entero en una línea; si no caben todos, pasan a la siguiente */
.footer__enlace {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  text-decoration: none;
  white-space: nowrap;
}

/* Aviso de proyecto de demostración, centrado bajo las tres columnas */
.footer__aviso {
  margin: -4px 0 0;
  padding: 0 20px 12px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

/* A la derecha: el texto de copyright */
.footer__derecha {
  justify-self: end;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
}

.footer__text {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  white-space: nowrap;
}

@media (hover: hover) {
  .footer__enlace:hover {
    color: var(--color-accent-dark);
  }
}

/* En pantallas medianas el texto largo no cabe en la misma fila: se apila */
@media (max-width: 1100px) {
  .footer__content {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .footer__logo,
  .footer__derecha {
    justify-self: center;
  }

  .footer__text {
    white-space: normal;
  }
}

@media (max-width: 768px) {
  .footer__content {
    display: flex;
    flex-direction: column;
    text-align: center;
    padding: 12px 20px;
  }

  .footer__derecha {
    justify-content: center;
  }

  /* El copyright en dos líneas limpias: la marca y, debajo, la autoría */
  .footer__text [data-testid="footer-autoria"] {
    display: block;
  }
}
</style>