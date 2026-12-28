import { test, expect } from "@playwright/test";
import { datosUsuario, registrar, iniciarSesion } from "./helpers/auth.js";

// Cierra la sesión desde el menú de la cuenta
async function cerrarSesion(page) {
  await page.getByRole("button", { name: "Abrir menú de mi cuenta" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
}

// En la beta gratuita no hay tarifa ni pagos: la familia solicita, la persona cuidadora
// acepta y completa el servicio, y la familia ve la solicitud completada sin opción de pagar
test("la familia solicita y la persona cuidadora acepta y completa, sin pagos", async ({
  page,
}) => {
  // Datos de los dos usuarios (el nombre del cuidador es único en cada ejecución)
  const nombreCuidador = "Pepe " + Date.now();
  const cuidador = datosUsuario(nombreCuidador, "cuidador");
  const familia = datosUsuario("Ana Flujo", "familia");

  // 1. El cuidador se registra, entra y rellena su perfil
  await registrar(page, cuidador);
  await iniciarSesion(page, cuidador.email, cuidador.password);
  await page.getByRole("button", { name: "Abrir menú de mi cuenta" }).click();
  await page.getByRole("button", { name: "Editar mi perfil" }).click();
  await page.fill("#especialidad", "Geriatría");
  await page.fill("#anos", "4");
  await page.fill("#bio", "Cuido a personas mayores en casa y en el hospital.");
  await page.getByRole("button", { name: "Guardar perfil" }).click();
  await expect(page.getByText("Perfil guardado correctamente.")).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/e2e-04-perfil-cuidador.png" });
  await cerrarSesion(page);

  // 2. La familia se registra, entra y busca al cuidador
  await registrar(page, familia);
  await iniciarSesion(page, familia.email, familia.password);
  await page.getByRole("link", { name: "Buscar" }).click();
  // El buscador por nombre está dentro de «Más filtros»
  await page.getByText("Más filtros").click();
  await page
    .getByPlaceholder("Buscar por nombre o especialidad...")
    .fill(nombreCuidador);
  await expect(page.getByRole("link", { name: "Ver perfil" })).toBeVisible();
  // En la beta no se enseña ningún precio
  await expect(page.getByText("€/hora")).toHaveCount(0);
  await page.screenshot({ path: "docs/screenshots/e2e-05-buscar.png" });

  // 3. La familia entra en su perfil y le envía una solicitud
  await page.getByRole("link", { name: "Ver perfil" }).click();
  await page.getByRole("link", { name: "Pedir a" }).click();
  // Paso 1: para quién (grupo de edad, tipo de cuidado y edad)
  await page.getByText("Personas mayores").click();
  await page.getByRole("button", { name: "En el hospital" }).click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  // Paso 2: el cuidado hospitalario exige indicar el hospital y la ubicación
  await page.fill("#hospital", "Hospital de Cabueñes");
  await page.fill("#ubicacion", "Planta 2, habitación 214");
  await page.fill("#fecha", "2030-01-15");
  await page.fill("#hora-inicio", "09:00");
  await page.fill("#hora-fin", "12:00");
  await page.getByRole("button", { name: "Siguiente" }).click();
  // Paso 3: la edad de la persona cuidada
  await page.fill("#edad", "81");
  await page.getByRole("button", { name: "Siguiente" }).click();
  // Paso 4: se acepta el consentimiento y se envía
  await page.check("#consentimiento");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();

  // La pantalla de confirmación enseña los datos reales de la solicitud
  await expect(page.getByText("Solicitud enviada")).toBeVisible();
  await expect(page.getByText("Persona cuidada, 81 años")).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/e2e-06-confirmacion.png" });

  // La solicitud aparece como pendiente
  await page.getByRole("link", { name: "Ver mis solicitudes" }).click();
  await expect(page.getByText("Pendiente")).toBeVisible();
  await cerrarSesion(page);

  // 4. El cuidador entra y acepta la solicitud
  await iniciarSesion(page, cuidador.email, cuidador.password);
  await page.getByRole("link", { name: "Solicitudes" }).click();
  await page.getByRole("button", { name: "Aceptar" }).click();
  await expect(page.getByText("Aceptada", { exact: true })).toBeVisible();
  await cerrarSesion(page);

  // 5. Con la solicitud solo aceptada, la familia todavía no puede pagar
  await iniciarSesion(page, familia.email, familia.password);
  await page.getByRole("link", { name: "Solicitudes" }).click();
  await expect(page.getByText("Aceptada", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pagar" })).toHaveCount(0);
  await cerrarSesion(page);

  // 6. El cuidador presta el servicio y marca la solicitud como completada
  await iniciarSesion(page, cuidador.email, cuidador.password);
  await page.getByRole("link", { name: "Solicitudes" }).click();
  await page.getByRole("button", { name: "Marcar como completada" }).click();
  await expect(page.getByText("Completada", { exact: true })).toBeVisible();
  await cerrarSesion(page);

  // 7. La familia entra y ve la solicitud completada, sin opción de pagar
  await iniciarSesion(page, familia.email, familia.password);
  await page.getByRole("link", { name: "Solicitudes" }).click();
  await expect(page.getByText("Completada", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pagar" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pagos" })).toHaveCount(0);
  await page.screenshot({ path: "docs/screenshots/e2e-12-solicitud-completada.png" });

  // 8. Aunque escriba la dirección de los pagos, la web la manda al inicio
  await page.goto("/pagos");
  await expect(page).toHaveURL("/");
});
