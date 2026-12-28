import { describe, test, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import LoginView from '../../../views/auth/LoginView.vue'
import AuthRepository from '../../../repositories/AuthRepository'
import { useAuthStore } from '../../../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [],
})

function montarVista() {
  const pinia = createPinia()
  const wrapper = mount(LoginView, { global: { plugins: [router, pinia] } })
  return { wrapper, pinia }
}

async function esperar() {
  await new Promise((resolve) => setTimeout(resolve, 0))
}

// ACOM-310: botones para probar la web como familia o como persona cuidadora
describe('LoginView · demostración', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    sessionStorage.clear()
  })

  test('con la demostración apagada no se muestran los botones', () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'false')
    const { wrapper } = montarVista()

    expect(wrapper.find('[data-testid="login-demo"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Probar como familia')
  })

  test('sin la variable tampoco se muestran', () => {
    const { wrapper } = montarVista()

    expect(wrapper.find('[data-testid="demo-familia"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="demo-cuidador"]').exists()).toBe(false)
  })

  test('con la demostración activa se muestran los dos botones', () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    const { wrapper } = montarVista()

    expect(wrapper.find('[data-testid="demo-familia"]').text()).toBe('Probar como familia')
    expect(wrapper.find('[data-testid="demo-cuidador"]').text()).toBe(
      'Probar como persona cuidadora'
    )
  })

  test('avisa de que la cuenta es compartida y se reinicia', () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    const { wrapper } = montarVista()

    const texto = wrapper.find('[data-testid="login-demo"]').text()
    expect(texto).toContain('compartida')
    expect(texto).toContain('cada noche')
    expect(texto).toContain('no escribas datos personales reales')
  })

  test('es accesible: la sección tiene título y los botones no envían el formulario', () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    const { wrapper } = montarVista()

    const seccion = wrapper.find('[data-testid="login-demo"]')
    expect(seccion.attributes('aria-labelledby')).toBe('login-demo-titulo')
    expect(wrapper.find('#login-demo-titulo').exists()).toBe(true)
    expect(wrapper.find('[data-testid="demo-familia"]').attributes('type')).toBe('button')
    expect(wrapper.find('[data-testid="demo-cuidador"]').attributes('type')).toBe('button')
    expect(wrapper.find('form').find('[data-testid="demo-familia"]').exists()).toBe(false)
  })

  test('"Probar como familia" pide la sesión de familia, la marca como demostración y va al inicio', async () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    vi.spyOn(AuthRepository.prototype, 'iniciarSesionDemo').mockResolvedValue({
      id: 3,
      username: 'familia@demo.invalid',
      roles: 'FAMILIA',
      token: 'token-demo',
    })
    const push = vi.spyOn(router, 'push').mockResolvedValue()
    const { wrapper, pinia } = montarVista()

    await wrapper.find('[data-testid="demo-familia"]').trigger('click')
    await esperar()

    expect(AuthRepository.prototype.iniciarSesionDemo).toHaveBeenCalledWith('FAMILIA')
    const store = useAuthStore(pinia)
    expect(store.estaAutenticado).toBe(true)
    expect(store.token).toBe('token-demo')
    expect(store.esDemo).toBe(true)
    expect(push).toHaveBeenCalledWith('/')
  })

  test('"Probar como persona cuidadora" pide la sesión de persona cuidadora', async () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    vi.spyOn(AuthRepository.prototype, 'iniciarSesionDemo').mockResolvedValue({
      id: 4,
      username: 'cuidador2@demo.invalid',
      roles: 'CUIDADOR',
      token: 'token-cuidador',
    })
    vi.spyOn(router, 'push').mockResolvedValue()
    const { wrapper, pinia } = montarVista()

    await wrapper.find('[data-testid="demo-cuidador"]').trigger('click')
    await esperar()

    expect(AuthRepository.prototype.iniciarSesionDemo).toHaveBeenCalledWith('CUIDADOR')
    expect(useAuthStore(pinia).rol).toBe('CUIDADOR')
    expect(useAuthStore(pinia).esDemo).toBe(true)
  })

  test('si la demostración está apagada en el servidor (404) lo explica y no inicia sesión', async () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    const error = new Error('No se pudo entrar a la demostración')
    error.status = 404
    vi.spyOn(AuthRepository.prototype, 'iniciarSesionDemo').mockRejectedValue(error)
    const { wrapper, pinia } = montarVista()

    await wrapper.find('[data-testid="demo-familia"]').trigger('click')
    await esperar()

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'La demostración no está disponible ahora mismo.'
    )
    expect(useAuthStore(pinia).estaAutenticado).toBe(false)
  })

  test('con otro error (por ejemplo demasiados intentos) enseña el motivo', async () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    const error = new Error('No se pudo entrar a la demostración')
    error.status = 429
    error.detalle = 'Demasiados intentos, espera un minuto.'
    vi.spyOn(AuthRepository.prototype, 'iniciarSesionDemo').mockRejectedValue(error)
    const { wrapper } = montarVista()

    await wrapper.find('[data-testid="demo-cuidador"]').trigger('click')
    await esperar()

    expect(wrapper.find('[role="alert"]').text()).toContain('Demasiados intentos, espera un minuto.')
  })

  test('mientras entra, los botones se desactivan para no pedir dos sesiones', async () => {
    vi.stubEnv('VITE_DEMO_ACTIVA', 'true')
    let resolver
    vi.spyOn(AuthRepository.prototype, 'iniciarSesionDemo').mockReturnValue(
      new Promise((resolve) => {
        resolver = resolve
      })
    )
    vi.spyOn(router, 'push').mockResolvedValue()
    const { wrapper } = montarVista()

    await wrapper.find('[data-testid="demo-familia"]').trigger('click')

    expect(wrapper.find('[data-testid="demo-familia"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-testid="demo-cuidador"]').attributes('disabled')).toBeDefined()

    resolver({ id: 1, username: 'familia@demo.invalid', roles: 'FAMILIA', token: 't' })
    await esperar()

    expect(wrapper.find('[data-testid="demo-familia"]').attributes('disabled')).toBeUndefined()
  })
})
