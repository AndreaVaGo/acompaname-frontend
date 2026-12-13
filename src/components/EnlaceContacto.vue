<script setup>
import { computed } from "vue";
import { EMAIL_CONTACTO } from "@/utils/contacto";

// Enseña el correo de contacto como enlace. Si todavía es el marcador (sin "@"),
// lo enseña como texto normal, porque un enlace de correo roto no sirve de nada.
const props = defineProps({
  correo: { type: String, default: EMAIL_CONTACTO },
});

const esCorreo = computed(() => props.correo.includes("@"));
</script>

<template>
  <a v-if="esCorreo" :href="`mailto:${correo}`">{{ correo }}</a>
  <span v-else data-testid="contacto-pendiente">{{ correo }}</span>
</template>
