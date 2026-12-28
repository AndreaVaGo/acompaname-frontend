// Demostración pública (ACOM-310).
// VITE_DEMO_ACTIVA=true enseña en el login los botones para probar la web sin cuenta.
// Debe coincidir con DEMO_ACTIVO del back: si el back la tiene apagada, esos botones no funcionarían.
// Si la variable no existe o tiene otro valor, la demostración queda apagada y no se muestra nada.
export function demoActiva() {
  return import.meta.env.VITE_DEMO_ACTIVA === "true";
}

// Los dos tipos de cuenta que se pueden probar. El valor es el que espera el back en /demo/sesion
export const TIPOS_DEMO = {
  FAMILIA: "FAMILIA",
  CUIDADOR: "CUIDADOR",
};
