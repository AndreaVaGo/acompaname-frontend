import { describe, test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminUsuarios from '../../../components/admin/AdminUsuarios.vue'

const USUARIOS = [
  { id: 1, nombre: 'Ana', email: 'ana@test.com', telefono: '600', rol: 'FAMILIA', activo: true },
  { id: 2, nombre: 'Pepe', email: 'pepe@test.com', telefono: '611', rol: 'CUIDADOR', activo: true },
  { id: 3, nombre: 'Luis', email: 'luis@test.com', telefono: '622', rol: 'FAMILIA', activo: false },
  { id: 9, nombre: 'Admin', email: 'admin@test.com', telefono: '633', rol: 'ADMIN', activo: true },
]

function montar(idPropio, lista) {
  return mount(AdminUsuarios, {
    props: { usuarios: lista || USUARIOS, idPropio: idPropio },
  })
}

// Busca el botón de grupo (Todos, Familias, Personas cuidadoras o Administradores) por su nombre
function botonGrupo(wrapper, nombre) {
  return wrapper
    .findAll('.admin-filtros__boton')
    .find((boton) => boton.text().startsWith(nombre))
}

describe('AdminUsuarios', () => {
  test('muestra el nombre, el email y el rol de cada usuario', () => {
    const wrapper = montar(9)

    expect(wrapper.text()).toContain('Ana')
    expect(wrapper.text()).toContain('ana@test.com')
    expect(wrapper.text()).toContain('Familia')
    expect(wrapper.text()).toContain('Persona cuidadora')
    expect(wrapper.text()).toContain('Administrador')
  })

  test('los usuarios activos dicen Activo y los bloqueados dicen Bloqueado', () => {
    const wrapper = montar(9)

    const filas = wrapper.findAll('tbody tr')

    expect(filas[0].text()).toContain('Activo')
    expect(filas[2].text()).toContain('Bloqueado')
    expect(filas[2].text()).not.toContain('Activo')
  })

  test('un usuario activo tiene el botón Bloquear y uno bloqueado, Desbloquear', () => {
    const wrapper = montar(9)

    const filas = wrapper.findAll('tbody tr')

    expect(filas[0].find('button').text()).toBe('Bloquear')
    expect(filas[2].find('button').text()).toBe('Desbloquear')
  })

  test('al pulsar el botón avisa con el usuario de esa fila', async () => {
    const wrapper = montar(9)

    await wrapper.findAll('tbody tr')[1].find('button').trigger('click')

    expect(wrapper.emitted('cambiarActivo').length).toBe(1)
    expect(wrapper.emitted('cambiarActivo')[0][0].id).toBe(2)
  })

  test('en la cuenta propia no hay botón y pone Tú', () => {
    const wrapper = montar(9)

    const filaAdmin = wrapper.findAll('tbody tr')[3]

    expect(filaAdmin.find('button').exists()).toBe(false)
    expect(filaAdmin.text()).toContain('Tú')
  })

  test('el id propio puede llegar como texto', () => {
    const wrapper = montar('9')

    const filaAdmin = wrapper.findAll('tbody tr')[3]

    expect(filaAdmin.find('button').exists()).toBe(false)
  })

  test('hay un botón por grupo con cuántos usuarios tiene', () => {
    const wrapper = montar(9)

    const botones = wrapper.findAll('.admin-filtros__boton')

    expect(botones).toHaveLength(4)
    expect(botones[0].text()).toContain('Todos')
    expect(botones[0].text()).toContain('4')
    expect(botones[1].text()).toContain('Familias')
    expect(botones[1].text()).toContain('2')
    expect(botones[2].text()).toContain('Personas cuidadoras')
    expect(botones[2].text()).toContain('1')
    expect(botones[3].text()).toContain('Administradores')
    expect(botones[3].text()).toContain('1')
  })

  test('al principio está elegido Todos y se ven todos los usuarios', () => {
    const wrapper = montar(9)

    expect(botonGrupo(wrapper, 'Todos').classes()).toContain('admin-filtros__boton--activo')
    expect(botonGrupo(wrapper, 'Todos').attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('tbody tr')).toHaveLength(4)
    expect(wrapper.text()).toContain('4 usuarios')
  })

  test('el botón Familias solo enseña a las familias', async () => {
    const wrapper = montar(9)

    await botonGrupo(wrapper, 'Familias').trigger('click')

    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.text()).toContain('Ana')
    expect(wrapper.text()).toContain('Luis')
    expect(wrapper.text()).not.toContain('Pepe')
    expect(wrapper.text()).toContain('2 usuarios')
  })

  test('al elegir un grupo, ese botón queda marcado y Todos deja de estarlo', async () => {
    const wrapper = montar(9)

    await botonGrupo(wrapper, 'Familias').trigger('click')

    expect(botonGrupo(wrapper, 'Familias').classes()).toContain('admin-filtros__boton--activo')
    expect(botonGrupo(wrapper, 'Familias').attributes('aria-pressed')).toBe('true')
    expect(botonGrupo(wrapper, 'Todos').classes()).not.toContain('admin-filtros__boton--activo')
    expect(botonGrupo(wrapper, 'Todos').attributes('aria-pressed')).toBe('false')
  })

  test('el botón Personas cuidadoras solo enseña a las personas cuidadoras y dice 1 usuario', async () => {
    const wrapper = montar(9)

    await botonGrupo(wrapper, 'Personas cuidadoras').trigger('click')

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('Pepe')
    expect(wrapper.text()).toContain('1 usuario')
    expect(wrapper.text()).not.toContain('1 usuarios')
  })

  test('el botón Administradores solo enseña a los administradores', async () => {
    const wrapper = montar(9)

    await botonGrupo(wrapper, 'Administradores').trigger('click')

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('admin@test.com')
  })

  test('al volver a Todos se ven otra vez todos los usuarios', async () => {
    const wrapper = montar(9)
    await botonGrupo(wrapper, 'Personas cuidadoras').trigger('click')

    await botonGrupo(wrapper, 'Todos').trigger('click')

    expect(wrapper.findAll('tbody tr')).toHaveLength(4)
  })

  test('el buscador encuentra por nombre sin mirar mayúsculas', async () => {
    const wrapper = montar(9)

    await wrapper.find('input[type="search"]').setValue('PEPE')

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('pepe@test.com')
  })

  test('el buscador también encuentra por email', async () => {
    const wrapper = montar(9)

    await wrapper.find('input[type="search"]').setValue('luis@')

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('Luis')
  })

  test('el botón de grupo y el buscador funcionan a la vez', async () => {
    const wrapper = montar(9)

    await botonGrupo(wrapper, 'Familias').trigger('click')
    await wrapper.find('input[type="search"]').setValue('ana')

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('ana@test.com')
    expect(wrapper.text()).not.toContain('Luis')
  })

  test('los contadores de los botones no cambian al buscar', async () => {
    const wrapper = montar(9)

    await wrapper.find('input[type="search"]').setValue('ana')

    expect(botonGrupo(wrapper, 'Familias').text()).toContain('2')
    expect(botonGrupo(wrapper, 'Todos').text()).toContain('4')
  })

  test('si nadie coincide con la búsqueda lo dice y no enseña la tabla', async () => {
    const wrapper = montar(9)

    await wrapper.find('input[type="search"]').setValue('zzz')

    expect(wrapper.text()).toContain('Ningún usuario coincide con la búsqueda.')
    expect(wrapper.find('table').exists()).toBe(false)
  })

  test('sin usuarios dice que no hay usuarios', () => {
    const wrapper = montar(9, [])

    expect(wrapper.text()).toContain('No hay usuarios.')
    expect(wrapper.find('table').exists()).toBe(false)
  })

  test('con un grupo elegido, el botón avisa con el usuario que se ve en esa fila', async () => {
    const wrapper = montar(9)
    await botonGrupo(wrapper, 'Personas cuidadoras').trigger('click')

    await wrapper.find('tbody tr button').trigger('click')

    expect(wrapper.emitted('cambiarActivo')[0][0].id).toBe(2)
  })

  test('la tabla va dentro del contenedor con los estilos compartidos', () => {
    const wrapper = montar(9)

    expect(wrapper.find('.admin-tabla table').exists()).toBe(true)
  })

  test('la celda del email lleva la clase que deja partir los emails largos', () => {
    const wrapper = montar(9)

    const celda = wrapper.find('td[data-label="Email"]')

    expect(celda.classes()).toContain('admin-usuarios__celda-email')
    expect(celda.text()).toBe('ana@test.com')
  })
})

// Pulsa el nombre de una columna hasta que la tabla queda ordenada como se pide:
// direccion es 'asc' (▲) o 'desc' (▼); el primer clic ordena de menor a mayor y el siguiente al revés
async function pulsarFlecha(wrapper, nombre, direccion) {
  const cabecera = wrapper
    .findAll('th')
    .find((th) => th.find('.admin-cabecera-orden__texto').text() === nombre)
  const buscado = direccion === 'asc' ? 'ascending' : 'descending'
  for (let i = 0; i < 2 && cabecera.attributes('aria-sort') !== buscado; i++) {
    await cabecera.find('button').trigger('click')
  }
}
function nombres(wrapper) {
  return wrapper.findAll('tbody tr').map((fila) => fila.find('td[data-label="Nombre"]').text())
}

describe('AdminUsuarios · ordenar', () => {
  test('al principio salen en el orden en que llegan', () => {
    expect(nombres(montar(9))).toEqual(['Ana', 'Pepe', 'Luis', 'Admin'])
  })

  test('con ▲ en Nombre va de la A a la Z y con ▼ al revés', async () => {
    const wrapper = montar(9)

    await pulsarFlecha(wrapper, 'Nombre', 'asc')
    expect(nombres(wrapper)).toEqual(['Admin', 'Ana', 'Luis', 'Pepe'])

    await pulsarFlecha(wrapper, 'Nombre', 'desc')
    expect(nombres(wrapper)).toEqual(['Pepe', 'Luis', 'Ana', 'Admin'])
  })

  test('al ordenar por Estado salen primero los activos', async () => {
    const wrapper = montar(9)

    await pulsarFlecha(wrapper, 'Estado', 'asc')

    expect(nombres(wrapper)[3]).toBe('Luis')
  })

  test('el orden se mantiene al filtrar por rol', async () => {
    const wrapper = montar(9)

    await pulsarFlecha(wrapper, 'Nombre', 'asc')
    await botonGrupo(wrapper, 'Familias').trigger('click')

    expect(nombres(wrapper)).toEqual(['Ana', 'Luis'])
  })

  test('la cabecera ordenada avisa con aria-sort', async () => {
    const wrapper = montar(9)

    await pulsarFlecha(wrapper, 'Email', 'asc')

    expect(wrapper.find('th[aria-sort="ascending"] .admin-cabecera-orden__texto').text()).toBe('Email')
  })

  test('la columna Acción no se puede ordenar', () => {
    const wrapper = montar(9)
    const textos = wrapper.findAll('.admin-cabecera-orden__texto').map((texto) => texto.text())

    expect(textos).not.toContain('Acción')
  })

  test('el desplegable del móvil también ordena', async () => {
    const wrapper = montar(9)

    await wrapper.find('.admin-ordenar__select').setValue('nombre')

    expect(nombres(wrapper)).toEqual(['Admin', 'Ana', 'Luis', 'Pepe'])
  })
})
