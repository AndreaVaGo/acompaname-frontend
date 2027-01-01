import { describe, test, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import RegisterView from '../../../views/auth/RegisterView.vue'
import AuthRepository from '../../../repositories/AuthRepository'
import RoleRepository from '../../../repositories/RoleRepository'

const router = createRouter({
  history: createWebHistory(),
  routes: [],
})

const roles = [
  { id: 4, name: 'FAMILIA' },
  { id: 5, name: 'CUIDADOR' },
]

// Contraseña que cumple todas las reglas (mayúscula, minúscula, número y carácter especial)
const PASSWORD_VALIDA = 'Segura123!'

async function esperar() {
  await new Promise((resolve) => setTimeout(resolve, 0))
}

async function montarVista() {
  vi.spyOn(RoleRepository.prototype, 'getAll').mockResolvedValue(roles)
  const wrapper = mount(RegisterView, {
    global: {
      plugins: [router],
    },
  })
  await esperar()
  return wrapper
}

async function rellenarFormulario(wrapper) {
  await wrapper.find('#nombre').setValue('Ana López')
  await wrapper.find('#email').setValue('ana@test.com')
  await wrapper.find('#password').setValue(PASSWORD_VALIDA)
  await wrapper.find('#password-repetida').setValue(PASSWORD_VALIDA)
  await wrapper.find('#telefono').setValue('600111222')
  await wrapper.find('#acepta-terminos').setValue(true)
}

describe('RegisterView', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('muestra error si los campos están vacíos', async () => {
    const wrapper = await montarVista()

    await wrapper.find('form').trigger('submit')

    expect(wrapper.find('.register__error').exists()).toBe(true)
    expect(wrapper.findAll('.campo-error')).toHaveLength(6)
  })

  test('un email sin formato válido se marca en su campo y no registra', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('#email').setValue('ana')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-email').text()).toBe(
      'El email no tiene un formato válido.'
    )
    expect(wrapper.find('#email').attributes('aria-invalid')).toBe('true')
    expect(registrar).not.toHaveBeenCalled()
  })

  test('los errores por campo que manda el servidor se marcan en pantalla', async () => {
    const error = new Error('Error en la petición POST')
    error.status = 400
    error.detalle = JSON.stringify({ telefono: 'El telefono no puede estar vacío' })
    vi.spyOn(AuthRepository.prototype, 'register').mockRejectedValue(error)
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-telefono').text()).toBe(
      'El telefono no puede estar vacío'
    )
  })

  test('registra a una familia con el id de su rol y enseña que revise el correo', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const push = vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.findAll('.register__role')[0].trigger('click')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(registrar).toHaveBeenCalledWith({
      nombre: 'Ana López',
      email: 'ana@test.com',
      telefono: '600111222',
      password: PASSWORD_VALIDA,
      aceptaTerminos: true,
      rolesIds: [4],
    })
    expect(push).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Revisa tu correo')
  })

  test('al elegir cuidador se registra con el id del rol cuidador', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.findAll('.register__role')[1].trigger('click')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(registrar).toHaveBeenCalledTimes(1)
    expect(registrar.mock.calls[0][0].rolesIds).toEqual([5])
  })

  test('sin marcar la casilla de términos y privacidad no registra y lo avisa', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('#acepta-terminos').setValue(false)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-aceptaTerminos').text()).toBe(
      'Marca la casilla para poder crear tu cuenta.'
    )
    expect(wrapper.find('#acepta-terminos').attributes('aria-invalid')).toBe('true')
    expect(registrar).not.toHaveBeenCalled()
  })

  test('la casilla enlaza con los términos y con la política de privacidad', async () => {
    const wrapper = await montarVista()

    const enlaces = wrapper
      .find('.register__terminos')
      .findAll('a')
      .map((enlace) => enlace.attributes('href'))

    expect(enlaces).toEqual(['/terminos', '/privacidad'])
    expect(wrapper.find('#acepta-terminos').element.checked).toBe(false)
  })

  test('si el registro falla, muestra el error y no cambia de página', async () => {
    vi.spyOn(AuthRepository.prototype, 'register').mockRejectedValue(
      new Error('fallo')
    )
    const push = vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.text()).toContain('No se pudo completar el registro.')
    expect(push).not.toHaveBeenCalled()
  })

  test('si el email ya está registrado, muestra el motivo que da el servidor', async () => {
    const errorEmail = new Error('fallo')
    errorEmail.status = 409
    errorEmail.detalle = 'Ya existe un usuario con ese email'
    vi.spyOn(AuthRepository.prototype, 'register').mockRejectedValue(errorEmail)
    const push = vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.text()).toContain(
      'No se pudo completar el registro. Ya existe un usuario con ese email.'
    )
    expect(push).not.toHaveBeenCalled()
  })

  test('si el servidor rechaza los datos, avisa de que no son correctos', async () => {
    const errorDatos = new Error('fallo')
    errorDatos.status = 400
    vi.spyOn(AuthRepository.prototype, 'register').mockRejectedValue(errorDatos)
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.text()).toContain(
      'No se pudo completar el registro. Los datos enviados no son correctos.'
    )
  })

  test('si hay demasiados registros seguidos, avisa de que se espere un minuto', async () => {
    const errorDemasiados = new Error('fallo')
    errorDemasiados.status = 429
    vi.spyOn(AuthRepository.prototype, 'register').mockRejectedValue(
      errorDemasiados
    )
    const push = vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.text()).toContain(
      'No se pudo completar el registro. Demasiados intentos. Espera un minuto y vuelve a intentarlo.'
    )
    expect(push).not.toHaveBeenCalled()
  })

  test('si la dirección trae rol=cuidador, el rol cuidador ya viene marcado', async () => {
    await router.push('/registro?rol=cuidador')
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    vi.spyOn(router, 'push').mockResolvedValue()
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    // Se comprueba antes de enviar: después del registro el formulario ya no se ve
    expect(
      wrapper.findAll('.register__role')[1].classes()
    ).toContain('register__role--active')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(registrar.mock.calls[0][0].rolesIds).toEqual([5])
  })

  test('si la contraseña es débil, dice qué le falta y no registra', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('#password').setValue('abcdefgh')
    await wrapper.find('#password-repetida').setValue('abcdefgh')
    await wrapper.find('form').trigger('submit')
    await esperar()

    const error = wrapper.find('#error-password').text()
    expect(error).toContain('una letra mayúscula')
    expect(error).toContain('un número')
    expect(error).toContain('un carácter especial')
    expect(registrar).not.toHaveBeenCalled()
  })

  test('si las contraseñas no coinciden, avisa y no registra', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('#password-repetida').setValue('Otra123!x')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-passwordRepetida').text()).toBe(
      'Las contraseñas no coinciden.'
    )
    expect(wrapper.find('#password-repetida').attributes('aria-invalid')).toBe(
      'true'
    )
    expect(registrar).not.toHaveBeenCalled()
  })

  test('si falta repetir la contraseña, lo marca en ese campo', async () => {
    const registrar = vi
      .spyOn(AuthRepository.prototype, 'register')
      .mockResolvedValue({})
    const wrapper = await montarVista()

    await rellenarFormulario(wrapper)
    await wrapper.find('#password-repetida').setValue('')
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-passwordRepetida').text()).toBe(
      'Repite la contraseña.'
    )
    expect(wrapper.find('.register__error').text()).toBe(
      'Revisa los campos marcados en rojo.'
    )
    expect(registrar).not.toHaveBeenCalled()
  })

  test('al corregir un campo se quita su aviso y también el aviso general', async () => {
    const wrapper = await montarVista()

    await wrapper.find('#nombre').setValue('Ana López')
    await wrapper.find('#email').setValue('ana@test.com')
    await wrapper.find('#password').setValue('AnaPrueba26')
    await wrapper.find('#password-repetida').setValue('AnaPrueba26')
    await wrapper.find('#telefono').setValue('600111222')
    await wrapper.find('#acepta-terminos').setValue(true)
    await wrapper.find('form').trigger('submit')
    await esperar()

    expect(wrapper.find('#error-password').text()).toContain('un carácter especial')
    expect(wrapper.find('.register__error').exists()).toBe(true)

    await wrapper.find('#password').setValue('AnaPrueba26@')
    await wrapper.find('#password-repetida').setValue('AnaPrueba26@')
    await esperar()

    expect(wrapper.find('#error-password').exists()).toBe(false)
    expect(wrapper.find('.register__error').exists()).toBe(false)
  })
})