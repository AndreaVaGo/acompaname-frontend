import { describe, test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminMenu from '../../../components/admin/AdminMenu.vue'

const SECCIONES = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'solicitudes', texto: 'Solicitudes' },
  { id: 'usuarios', texto: 'Usuarios' },
]

function montarMenu(activa = 'resumen') {
  return mount(AdminMenu, { props: { secciones: SECCIONES, activa } })
}

describe('AdminMenu', () => {
  test('muestra un botón por cada sección', () => {
    const wrapper = montarMenu()

    const textos = wrapper.findAll('.admin-menu__boton').map((boton) => boton.text())

    expect(textos).toEqual(['Resumen', 'Solicitudes', 'Usuarios'])
  })

  test('marca como actual solo la sección activa', () => {
    const wrapper = montarMenu('usuarios')

    const botones = wrapper.findAll('.admin-menu__boton')

    expect(botones[0].attributes('aria-current')).toBeUndefined()
    expect(botones[1].attributes('aria-current')).toBeUndefined()
    expect(botones[2].attributes('aria-current')).toBe('page')
    expect(botones[2].classes()).toContain('admin-menu__boton--activo')
  })

  test('al pulsar una sección avisa con su id', async () => {
    const wrapper = montarMenu()

    await wrapper.findAll('.admin-menu__boton')[1].trigger('click')

    expect(wrapper.emitted('cambiar')).toEqual([['solicitudes']])
  })

  test('el menú tiene una etiqueta accesible', () => {
    const wrapper = montarMenu()

    expect(wrapper.find('nav').attributes('aria-label')).toBe('Secciones del panel')
  })

  test('en móvil el botón de arriba enseña la sección actual y abre y cierra la lista', async () => {
    const wrapper = montarMenu('usuarios')
    const actual = wrapper.find('.admin-menu__actual')

    expect(actual.text()).toBe('Usuarios')
    expect(actual.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('.admin-menu__lista--abierta').exists()).toBe(false)

    await actual.trigger('click')

    expect(actual.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.admin-menu__lista--abierta').exists()).toBe(true)

    await actual.trigger('click')

    expect(wrapper.find('.admin-menu__lista--abierta').exists()).toBe(false)
  })

  test('al elegir una sección avisa y la lista se cierra', async () => {
    const wrapper = montarMenu()

    await wrapper.find('.admin-menu__actual').trigger('click')
    await wrapper.findAll('.admin-menu__boton')[2].trigger('click')

    expect(wrapper.emitted('cambiar')).toEqual([['usuarios']])
    expect(wrapper.find('.admin-menu__lista--abierta').exists()).toBe(false)
  })

  test('con Escape se cierra la lista', async () => {
    const wrapper = montarMenu()

    await wrapper.find('.admin-menu__actual').trigger('click')
    await wrapper.find('nav').trigger('keydown', { key: 'Escape' })

    expect(wrapper.find('.admin-menu__lista--abierta').exists()).toBe(false)
  })
})
