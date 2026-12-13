// Funciones que comparten los tests e2e para registrarse y entrar

// Número distinto en cada ejecución, para que los emails no se repitan
const numero = Date.now();

// Cumple la regla de contraseña segura: mayúscula, minúscula, número y carácter especial
export const PASSWORD = "Zorro-Azul472!";

export function datosUsuario(nombre, rol) {
  const nombreSinEspacios = nombre.toLowerCase().replaceAll(" ", ".");
  return {
    nombre: nombre,
    email: nombreSinEspacios + "." + numero + "@test.com",
    telefono: "600123456",
    password: PASSWORD,
    rol: rol,
  };
}

// Rellena el formulario de registro y pulsa "Crear mi cuenta"
export async function rellenarRegistro(page, usuario) {
  await page.goto("/registro");
  // Esperamos a que la página termine de cargar los roles
  await page.waitForLoadState("networkidle");

  // La contraseña repetida es la misma, salvo que el test pida otra
  // (usuario.passwordRepetida) para comprobar el aviso de que no coinciden
  const repetida = usuario.passwordRepetida || usuario.password;

  await page.fill("#nombre", usuario.nombre);
  await page.fill("#email", usuario.email);
  await page.fill("#password", usuario.password);
  await page.fill("#password-repetida", repetida);
  await page.fill("#telefono", usuario.telefono);
  await page.check("#acepta-terminos");

  // Cada botón de rol tiene un texto distinto: "Ofrezco servicios" / "Busco una persona cuidadora"
  if (usuario.rol === "cuidador") {
    await page.getByRole("button", { name: "Ofrezco servicios" }).click();
  } else {
    await page
      .getByRole("button", { name: "Busco una persona cuidadora" })
      .click();
  }

  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
}

// Registra al usuario y espera a llegar a la pantalla de login
export async function registrar(page, usuario) {
  await rellenarRegistro(page, usuario);
  await page.waitForURL("/login");
}

export async function iniciarSesion(page, email, password) {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: "Entrar" }).click();
}