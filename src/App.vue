<script setup>
import { ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import NavBar from './components/NavBar.vue'
import AppFooter from './components/AppFooter.vue'
import AvisoDemostracion from './components/AvisoDemostracion.vue'

// El pie no se pinta hasta que la primera pantalla está lista (las pantallas se cargan bajo demanda).
// Si se pintara antes, aparecería en mitad de la ventana y saltaría hacia abajo al llegar el contenido
const router = useRouter()
const primeraPantallaLista = ref(false)
router.isReady().then(() => {
  primeraPantallaLista.value = true
})
</script>

<template>
  <!-- Enlace para quien navega con teclado: salta la barra y va al contenido -->
  <a href="#contenido" class="saltar-contenido">Saltar al contenido</a>
  <NavBar />
  <main id="contenido" tabindex="-1">
    <!-- Al cambiar de página, la antigua se desvanece y la nueva entra suavemente (estilos en base.css) -->
    <RouterView v-slot="{ Component, route }">
      <Transition name="pagina" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter v-if="primeraPantallaLista" />
  <!-- Solo se ve en las cuentas de demostración -->
  <AvisoDemostracion />
</template>

