import { describe, test, expect, vi } from 'vitest'
import { mount, shallowMount, RouterLinkStub } from '@vue/test-utils'
import SolicitudCard from '../../components/SolicitudCard.vue'

// Estos tests comprueban los pagos y los precios, que en la beta están escondidos:
// se activa el interruptor solo aquí. Lo que se ve con el interruptor apagado se
// prueba en PagosEscondidosBeta.spec.js.
vi.mock('@/utils/funcionesBeta', async (importOriginal) => ({
  ...(await importOriginal()),
  PAGOS_ACTIVOS: true,
}))

function crearSolicitud(estado) {
  return {
    id: 1,
    nombrePaciente: 'Antonio Serrano',
    tipoCuidado: 'Hospitalario',
    fechaCuidado: '2026-08-12',
    notas: 'Ingreso previsto de 4 noches.',
    estado: estado,
  }
}

function montarTarjeta(estado, pagado) {
  return mount(SolicitudCard, {
    props: {
      solicitud: crearSolicitud(estado),
      nombreMostrado: 'Familia Serrano',
      mostrarAcciones: false,
      pagado: pagado,
    },
    global: {
      stubs: { RouterLink: RouterLinkStub },
    },
  })
}

// Tarjeta tal y como la ve el cuidador (con acciones)
function montarTarjetaCuidador(estado, completar) {
  return mount(SolicitudCard, {
    props: {
      solicitud: crearSolicitud(estado),
      nombreMostrado: 'Familia Serrano',
      mostrarAcciones: true,
      completar: completar,
    },
    global: {
      stubs: { RouterLink: RouterLinkStub },
    },
  })
}

describe('SolicitudCard', () => {
  test('muestra el nombre correcto', () => {
    const solicitud = {
      paciente: 'Antonio Serrano',
      tipoCuidado: 'Hospitalario',
      fechaInicio: '12 de agosto de 2026',
      notas: 'Ingreso previsto de 4 noches.',
      estado: 'pendiente',
    }

    const wrapper = shallowMount(SolicitudCard, {
      props: {
        solicitud: solicitud,
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
    })

    expect(wrapper.text()).toContain('Familia Serrano')
  })

  test('muestra el botón Pagar si la solicitud está completada y sin pagar', () => {
    const wrapper = montarTarjeta('COMPLETADA', false)

    expect(wrapper.text()).toContain('Pagar')
    expect(wrapper.text()).not.toContain('Pagado')
  })

  test('el botón Pagar lleva a la página de pago de esa solicitud', () => {
    const wrapper = montarTarjeta('COMPLETADA', false)

    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/pagar/1')
  })

  test('muestra Pagado en vez del botón si el pago ya está hecho', () => {
    const wrapper = montarTarjeta('COMPLETADA', true)

    expect(wrapper.text()).toContain('Pagado')
    expect(wrapper.text()).not.toContain('Pagar')
  })

  test('no muestra ni Pagar ni Pagado si la solicitud está aceptada', () => {
    const wrapper = montarTarjeta('ACEPTADA', false)

    expect(wrapper.text()).not.toContain('Pagar')
    expect(wrapper.text()).not.toContain('Pagado')
    // Solo queda el enlace del chat, ninguno para pagar ni valorar
    const enlaces = wrapper.findAllComponents(RouterLinkStub).map((enlace) => enlace.props('to'))
    expect(enlaces).toEqual(['/chat/1'])
  })

  test('no muestra ni Pagar ni Pagado si la solicitud está pendiente', () => {
    const wrapper = montarTarjeta('PENDIENTE', false)

    expect(wrapper.text()).not.toContain('Pagar')
    expect(wrapper.text()).not.toContain('Pagado')
  })

  test('muestra las notas si la solicitud tiene notas', () => {
    const wrapper = montarTarjeta('PENDIENTE', false)

    expect(wrapper.text()).toContain('Ingreso previsto de 4 noches.')
  })

  test('no muestra la línea de notas si la solicitud no tiene notas', () => {
    const solicitud = crearSolicitud('PENDIENTE')
    solicitud.notas = ''

    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: solicitud,
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    expect(wrapper.text()).not.toContain('📝')
  })

  test('muestra las fechas de inicio y de fin en formato día-mes-año', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('PENDIENTE'), fechaFin: '2026-08-19' },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    expect(wrapper.text()).toContain('Inicio: 12-08-2026')
    expect(wrapper.text()).toContain('Fin: 19-08-2026')
    expect(wrapper.text()).not.toContain('2026-08-12')
  })

  test('muestra la hora de inicio y la de fin junto a las fechas', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('PENDIENTE'), horaInicio: '09:00:00', horaFin: '12:00:00' },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    expect(wrapper.text()).toContain('Inicio: 12-08-2026 · 09:00')
    expect(wrapper.text()).toContain('Fin: 12-08-2026 · 12:00')
  })

  test('con varios días la hora de fin va con la fecha de fin', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: {
          ...crearSolicitud('PENDIENTE'),
          fechaFin: '2026-08-14',
          horaInicio: '22:00:00',
          horaFin: '08:00:00',
        },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    expect(wrapper.text()).toContain('Inicio: 12-08-2026 · 22:00')
    expect(wrapper.text()).toContain('Fin: 14-08-2026 · 08:00')
  })

  test('no muestra la línea de fin si la solicitud no tiene fecha de fin', () => {
    const wrapper = montarTarjeta('PENDIENTE', false)

    expect(wrapper.text()).not.toContain('Fin:')
  })

  test('muestra las necesidades del paciente con su nombre', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: {
          ...crearSolicitud('PENDIENTE'),
          necesidades: ['movilidad', 'nocturno'],
        },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    const etiquetas = wrapper.findAll('.solicitudes__necesidad')
    expect(etiquetas.length).toBe(2)
    expect(etiquetas[0].text()).toBe('Movilidad reducida')
    expect(etiquetas[1].text()).toBe('Acompañamiento nocturno')
  })

  test('muestra con su nombre las tareas nuevas (ACOM-279)', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: {
          ...crearSolicitud('PENDIENTE'),
          necesidades: ['compania', 'citas'],
        },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    const etiquetas = wrapper.findAll('.solicitudes__necesidad')
    expect(etiquetas.length).toBe(2)
    expect(etiquetas[0].text()).toBe('Compañía y estimulación')
    expect(etiquetas[1].text()).toBe('Acompañar a citas o pruebas')
  })

  test('no muestra el bloque de necesidades si no hay ninguna', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('PENDIENTE'), necesidades: [] },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
      },
      global: {
        stubs: { RouterLink: RouterLinkStub },
      },
    })

    expect(wrapper.find('.solicitudes__necesidades').exists()).toBe(false)
  })

  test('una solicitud antigua sin necesidades se muestra sin errores', () => {
    const wrapper = montarTarjeta('PENDIENTE', false)

    expect(wrapper.find('.solicitudes__necesidades').exists()).toBe(false)
    expect(wrapper.text()).toContain('Antonio Serrano')
  })

  test('el cuidador ve el botón Marcar como completada si la solicitud está aceptada', () => {
    const wrapper = montarTarjetaCuidador('ACEPTADA', vi.fn())

    expect(wrapper.text()).toContain('Marcar como completada')
  })

  test('el cuidador no ve el botón Marcar como completada si la solicitud está pendiente', () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    expect(wrapper.text()).not.toContain('Marcar como completada')
  })

  test('la familia no ve el botón Marcar como completada', () => {
    const wrapper = montarTarjeta('ACEPTADA', false)

    expect(wrapper.text()).not.toContain('Marcar como completada')
  })

  test('al pulsar Marcar como completada se llama a completar con el id', async () => {
    const completar = vi.fn()
    const wrapper = montarTarjetaCuidador('ACEPTADA', completar)

    await wrapper.find('.solicitudes__completar').trigger('click')

    expect(completar).toHaveBeenCalledWith(1)
  })

  test('la familia ve la dirección sin pulsar nada', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('PENDIENTE'), direccion: 'Calle Uría 10, Oviedo' },
        nombreMostrado: 'Cuidador Pepe',
        mostrarAcciones: false,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.text()).toContain('Calle Uría 10, Oviedo')
  })

  test('el cuidador ve la tarjeta resumida hasta que pulsa Ver', async () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    expect(wrapper.text()).toContain('Antonio Serrano')
    expect(wrapper.text()).toContain('Inicio: 12-08-2026')
    expect(wrapper.text()).not.toContain('Ingreso previsto de 4 noches.')
    expect(wrapper.find('.solicitudes__modal').exists()).toBe(false)
    expect(wrapper.find('.solicitudes__ver').text()).toBe('Ver detalles')

    await wrapper.find('.solicitudes__ver').trigger('click')

    expect(wrapper.find('.solicitudes__modal').exists()).toBe(true)
    expect(wrapper.find('.solicitudes__modal').text()).toContain('Ingreso previsto de 4 noches.')
  })

  test('el cuidador cierra la ventana con el botón Cerrar', async () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    await wrapper.find('.solicitudes__ver').trigger('click')
    await wrapper.find('.solicitudes__cerrar-btn').trigger('click')

    expect(wrapper.find('.solicitudes__modal').exists()).toBe(false)
  })

  test('el cuidador cierra la ventana con la cruz', async () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    await wrapper.find('.solicitudes__ver').trigger('click')
    await wrapper.find('.solicitudes__cerrar').trigger('click')

    expect(wrapper.find('.solicitudes__modal').exists()).toBe(false)
  })

  test('el cuidador cierra la ventana al pulsar fuera de ella', async () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    await wrapper.find('.solicitudes__ver').trigger('click')
    await wrapper.find('.solicitudes__fondo').trigger('click')

    expect(wrapper.find('.solicitudes__modal').exists()).toBe(false)
  })

  test('la familia no ve ventana emergente, lo ve todo en la tarjeta', () => {
    const wrapper = montarTarjeta('PENDIENTE', false)

    expect(wrapper.find('.solicitudes__modal').exists()).toBe(false)
    expect(wrapper.find('.solicitudes__ver').exists()).toBe(false)
  })

  test('el cuidador ve Aceptar, Rechazar y el enlace Ver detalles en una solicitud pendiente', () => {
    const wrapper = montarTarjetaCuidador('PENDIENTE', vi.fn())

    expect(wrapper.text()).toContain('Aceptar')
    expect(wrapper.text()).toContain('Rechazar')
    expect(wrapper.find('.solicitudes__ver').exists()).toBe(true)
  })

  test('el cuidador no ve la dirección mientras la solicitud está pendiente', async () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('PENDIENTE'), direccion: 'Calle Uría 10, Oviedo' },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: true,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    await wrapper.find('.solicitudes__ver').trigger('click')

    expect(wrapper.text()).not.toContain('Calle Uría 10, Oviedo')
    expect(wrapper.text()).toContain('La dirección se mostrará cuando aceptes la solicitud')
  })

  test('el cuidador ve la dirección cuando la solicitud está aceptada', async () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud('ACEPTADA'), direccion: 'Calle Uría 10, Oviedo' },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: true,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    await wrapper.find('.solicitudes__ver').trigger('click')

    expect(wrapper.text()).toContain('Calle Uría 10, Oviedo')
  })

  test('una solicitud sin dirección no muestra ninguna línea de dirección', async () => {
    const wrapper = montarTarjetaCuidador('ACEPTADA', vi.fn())

    await wrapper.find('.solicitudes__ver').trigger('click')

    expect(wrapper.text()).not.toContain('📍')
  })

  test('el cuidador no ve el enlace Ver detalles en una solicitud completada', () => {
    const wrapper = montarTarjetaCuidador('COMPLETADA', vi.fn())

    expect(wrapper.find('.solicitudes__acciones').exists()).toBe(false)
    expect(wrapper.find('.solicitudes__ver').exists()).toBe(false)
  })

  test('el cuidador no ve el enlace Ver detalles en una solicitud rechazada', () => {
    const wrapper = montarTarjetaCuidador('RECHAZADA', vi.fn())

    expect(wrapper.find('.solicitudes__ver').exists()).toBe(false)
  })

  test('la tarjeta completada tiene su propio estilo de estado', () => {
    const wrapper = montarTarjeta('COMPLETADA', false)

    expect(wrapper.find('.solicitudes__estado--completada').exists()).toBe(true)
  })

  test('muestra el enlace al chat en solicitudes pendientes, aceptadas y completadas', () => {
    const estados = ['PENDIENTE', 'ACEPTADA', 'COMPLETADA']

    for (const estado of estados) {
      const wrapper = montarTarjeta(estado, true)
      const enlaces = wrapper.findAllComponents(RouterLinkStub).map((e) => e.props('to'))
      expect(enlaces).toContain('/chat/1')
      expect(wrapper.text()).toContain('Chat')
    }
  })

  test('no muestra el enlace al chat si la solicitud está rechazada', () => {
    const wrapper = montarTarjeta('RECHAZADA', false)

    const enlaces = wrapper.findAllComponents(RouterLinkStub).map((e) => e.props('to'))
    expect(enlaces).not.toContain('/chat/1')
    expect(wrapper.text()).not.toContain('Chat')
  })

  test('el cuidador también ve el enlace al chat', () => {
    const wrapper = montarTarjetaCuidador('ACEPTADA', vi.fn())

    const enlaces = wrapper.findAllComponents(RouterLinkStub).map((e) => e.props('to'))
    expect(enlaces).toContain('/chat/1')
  })

  test('con mensajes sin leer muestra el número en el botón del chat', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: crearSolicitud('ACEPTADA'),
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
        mensajesSinLeer: 3,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.find('.solicitudes__chat-nuevos').text()).toBe('3')
    expect(wrapper.find('[data-testid="enlace-chat"]').classes()).toContain('solicitudes__chat--nuevo')
  })

  test('el botón del chat avisa de los mensajes sin leer a los lectores de pantalla', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: crearSolicitud('ACEPTADA'),
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
        mensajesSinLeer: 2,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.find('[data-testid="enlace-chat"]').attributes('aria-label')).toBe(
      'Chat, 2 mensajes sin leer',
    )
  })

  test('sin mensajes sin leer no muestra ningún número', () => {
    const wrapper = montarTarjeta('ACEPTADA', false)

    expect(wrapper.find('.solicitudes__chat-nuevos').exists()).toBe(false)
    expect(wrapper.find('[data-testid="enlace-chat"]').classes()).not.toContain('solicitudes__chat--nuevo')
  })

  test('con cero mensajes sin leer tampoco muestra número', () => {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: crearSolicitud('ACEPTADA'),
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: false,
        mensajesSinLeer: 0,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.find('.solicitudes__chat-nuevos').exists()).toBe(false)
  })

  // Tarjeta del cuidador con dirección, con la ventana de detalles ya abierta
  async function abrirDetallesConDireccion(estado, mostrarAcciones, direccion = 'Calle Uría 10, Oviedo') {
    const wrapper = mount(SolicitudCard, {
      props: {
        solicitud: { ...crearSolicitud(estado), direccion: direccion },
        nombreMostrado: 'Familia Serrano',
        mostrarAcciones: mostrarAcciones,
      },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
    if (mostrarAcciones) {
      await wrapper.find('.solicitudes__ver').trigger('click')
    }
    return wrapper
  }

  test('el cuidador ve el enlace al mapa cuando la solicitud está aceptada', async () => {
    const wrapper = await abrirDetallesConDireccion('ACEPTADA', true)

    const enlace = wrapper.find('.solicitudes__mapa')
    expect(enlace.exists()).toBe(true)
    expect(enlace.attributes('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Calle%20Ur%C3%ADa%2010%2C%20Oviedo',
    )
  })

  test('el enlace al mapa se abre en otra pestaña sin dar acceso a la página de origen', async () => {
    const wrapper = await abrirDetallesConDireccion('ACEPTADA', true)

    const enlace = wrapper.find('.solicitudes__mapa')
    expect(enlace.attributes('target')).toBe('_blank')
    expect(enlace.attributes('rel')).toContain('noopener')
    expect(enlace.attributes('rel')).toContain('noreferrer')
  })

  test('el cuidador no ve el enlace al mapa mientras la solicitud está pendiente', async () => {
    const wrapper = await abrirDetallesConDireccion('PENDIENTE', true)

    expect(wrapper.find('.solicitudes__mapa').exists()).toBe(false)
  })

  test('la familia no ve el enlace al mapa en sus propias solicitudes', async () => {
    const wrapper = await abrirDetallesConDireccion('ACEPTADA', false)

    expect(wrapper.text()).toContain('Calle Uría 10, Oviedo')
    expect(wrapper.find('.solicitudes__mapa').exists()).toBe(false)
  })

  test('sin dirección no hay enlace al mapa', async () => {
    const wrapper = await abrirDetallesConDireccion('ACEPTADA', true, '')

    expect(wrapper.find('.solicitudes__mapa').exists()).toBe(false)
  })
})
