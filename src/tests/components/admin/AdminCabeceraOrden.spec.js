import { describe, test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminCabeceraOrden from '../../../components/admin/AdminCabeceraOrden.vue'

function montar(orden) {
  return mount(AdminCabeceraOrden, {
    props: { etiqueta: 'Fecha', clave: 'fecha', orden: orden },
    attachTo: document.createElement('tr'),
  })
}

describe('AdminCabeceraOrden', () => {
  test('enseña el nombre de la columna dentro de un solo botón', () => {
    const wrapper = montar({ clave: '', direccion: 'asc' })

    expect(wrapper.find('.admin-cabecera-orden__texto').text()).toBe('Fecha')
    expect(wrapper.findAll('button')).toHaveLength(1)
  })

  test('si no está ordenada por ella, aria-sort es none y la flecha sale apagada', () => {
    const wrapper = montar({ clave: 'nombre', direccion: 'asc' })

    expect(wrapper.find('th').attributes('aria-sort')).toBe('none')
    expect(wrapper.find('.admin-cabecera-orden__flecha').text()).toBe('⇅')
    expect(wrapper.findAll('.admin-cabecera-orden__flecha--activa')).toHaveLength(0)
  })

  test('el primer clic avisa con la columna y de menor a mayor', async () => {
    const wrapper = montar({ clave: '', direccion: 'asc' })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('ordenar')[0]).toEqual([{ clave: 'fecha', direccion: 'asc' }])
  })

  test('si ya está de menor a mayor, el clic la pone de mayor a menor', async () => {
    const wrapper = montar({ clave: 'fecha', direccion: 'asc' })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('ordenar')[0]).toEqual([{ clave: 'fecha', direccion: 'desc' }])
  })

  test('si ya está de mayor a menor, el clic vuelve a ponerla de menor a mayor', async () => {
    const wrapper = montar({ clave: 'fecha', direccion: 'desc' })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('ordenar')[0]).toEqual([{ clave: 'fecha', direccion: 'asc' }])
  })

  test('de menor a mayor enseña ▲, aria-sort dice ascending y la flecha se enciende', () => {
    const wrapper = montar({ clave: 'fecha', direccion: 'asc' })

    expect(wrapper.find('th').attributes('aria-sort')).toBe('ascending')
    expect(wrapper.find('.admin-cabecera-orden__flecha').text()).toBe('▲')
    expect(wrapper.find('.admin-cabecera-orden__flecha').classes()).toContain('admin-cabecera-orden__flecha--activa')
  })

  test('de mayor a menor enseña ▼ y aria-sort dice descending', () => {
    const wrapper = montar({ clave: 'fecha', direccion: 'desc' })

    expect(wrapper.find('th').attributes('aria-sort')).toBe('descending')
    expect(wrapper.find('.admin-cabecera-orden__flecha').text()).toBe('▼')
  })

  test('la flecha es decoración: los lectores de pantalla leen solo el nombre de la columna', () => {
    const wrapper = montar({ clave: 'fecha', direccion: 'asc' })

    expect(wrapper.find('.admin-cabecera-orden__flecha').attributes('aria-hidden')).toBe('true')
  })
})
