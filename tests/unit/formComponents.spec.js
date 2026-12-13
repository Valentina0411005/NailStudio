import { createElement, Fragment } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { Modal } from '../../src/components/ui/Modal.jsx'
import { ServiceSelectionButton } from '../../src/components/ServiceSelectionButton.jsx'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { CustomerProfilePage } from '../../src/pages/customer/CustomerProfilePage.jsx'
import { StoreHomePage } from '../../src/pages/store/StoreHomePage.jsx'
import { AppRoutes } from '../../src/routes/AppRoutes.jsx'
import { LoginPage } from '../../src/pages/customer/LoginPage.jsx'
import { RegisterPage } from '../../src/pages/customer/RegisterPage.jsx'
import { GoogleAuthButton } from '../../src/components/GoogleAuthButton.jsx'
import { ContactPage } from '../../src/pages/store/ContactPage.jsx'
import { ServiceReviews } from '../../src/components/ServiceReviews.jsx'
import { adminOperationRepository } from '../../src/services/adminOperationRepository.js'
import { authRepository } from '../../src/services/authRepository.js'
import { contactRepository } from '../../src/services/contactRepository.js'
import { reservationRepository } from '../../src/services/reservationRepository.js'
import { serviceRepository } from '../../src/services/serviceRepository.js'
import { useCart } from '../../src/hooks/useCart.js'

function CheckoutHarness() {
  const { items, addItem } = useCart()
  return createElement(
    Fragment,
    null,
    createElement('button', {
      id: 'seed-checkout-cart',
      onClick: () => addItem({
        id: 'manicure-tradicional',
        name: 'Manicure tradicional',
        price: 18000,
        durationMinutes: 45,
      }),
    }, 'Agregar servicio'),
    createElement('output', { id: 'checkout-cart-count' }, String(items.length)),
    createElement(AppRoutes),
  )
}

function ReservationButtonHarness() {
  const { items } = useCart()
  const location = useLocation()
  return createElement(
    Fragment,
    null,
    createElement(ServiceSelectionButton, {
      service: { id: 'reserve-test', name: 'Manicure', price: 18000, durationMinutes: 45 },
    }),
    createElement('output', { id: 'reservation-route' }, location.pathname),
    createElement('output', { id: 'reservation-count' }, String(items.length)),
  )
}

describe('form and modal components', () => {
  let container
  let root
  let originalGoogle

  beforeEach(() => {
    originalGoogle = window.google
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await authRepository.logout()
    flushSync(() => root.unmount())
    container.remove()
    window.google = originalGoogle
  })

  function setFieldValue(selector, value) {
    const field = container.querySelector(selector)
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')
    descriptor.set.call(field, value)
    flushSync(() => {
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  function submitForm() {
    const form = container.querySelector('form')
    flushSync(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  }

  async function flushAsyncUpdates() {
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})
  }

  it('renders specific registration errors in the DOM for missing required fields', () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(RegisterPage)))
    })

    submitForm()
    expect(container.textContent).toContain('Ingresa tu nombre.')
    expect(container.textContent).toContain('Ingresa tu correo electrónico.')
    expect(container.textContent).toContain('Debes aceptar los términos y condiciones.')
    expect(container.querySelector('[aria-invalid="true"]')).not.toBeNull()
  })

  it('shows only the requested showcase sections on the home page', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(StoreHomePage)))
    })
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Tu próximo momento comienza aquí')
    expect(container.textContent).toContain('Descubre el servicio ideal para ti.')
    expect(container.textContent).toContain('Palabras que inspiran')
    expect(container.textContent).toContain('Una experiencia que se siente')
    expect(container.textContent).toContain('Detalles que nos inspiran')
    expect(container.textContent).toContain('Encuentra tu categoría')
    expect(container.querySelector('.home-services-section')).toBeNull()
    expect(container.querySelector('.home-offers-section')).toBeNull()
    expect(container.querySelector('.home-blog-section')).toBeNull()
    expect(container.querySelector('.home-intro')).toBeNull()
    expect([...container.querySelectorAll('.content-section')].map((section) => (
      [...section.classList].find((className) => className.startsWith('home-'))
    ))).toEqual([
      'home-gallery-section',
      'home-categories-section',
      'home-benefits-section',
      'home-testimonials-section',
    ])
  })

  it('requires a customer session before adding a service to reservations', async () => {
    await authRepository.logout()
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/services'] },
        createElement(CartProvider, null, createElement(ReservationButtonHarness)),
      ))
    })

    flushSync(() => container.querySelector('button').click())
    await flushAsyncUpdates()
    await flushAsyncUpdates()

    expect(container.querySelector('#reservation-route').textContent).toBe('/account/login')
    expect(container.querySelector('#reservation-count').textContent).toBe('0')
  })

  it('redirects unauthenticated checkout visits to login', async () => {
    await authRepository.logout()
    expect(await authRepository.getSession()).toBeNull()
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/checkout'] },
        createElement(CartProvider, null, createElement(CheckoutHarness)),
      ))
    })
    await new Promise((resolve) => setTimeout(resolve, 25))
    flushSync(() => {})

    expect(container.querySelector('#checkout-first-name')).toBeNull()
    expect(container.textContent).not.toContain('Datos para continuar')
  })

  it('does not show customer profile or reservations to a guest', async () => {
    await authRepository.logout()
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/account/profile'] },
        createElement(CartProvider, null, createElement(AppRoutes)),
      ))
    })
    await new Promise((resolve) => setTimeout(resolve, 25))
    flushSync(() => {})

    expect(container.querySelector('.customer-profile-card')).toBeNull()
    expect(container.textContent).not.toContain('Historial de reservas')
  })

  it('shows Google sign-in and asks for its client ID before opening the account picker', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(LoginPage)))
    })
    expect(container.textContent).not.toContain('Ver perfil y reservas')

    const googleButton = [...container.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Ingresar con Google')
    expect(googleButton).toBeTruthy()
    flushSync(() => googleButton.click())
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Configura VITE_GOOGLE_CLIENT_ID')
    expect(await authRepository.getSession()).toBeNull()
  })

  it('shows the Google registration option and asks for its client ID', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(RegisterPage)))
    })

    const googleButton = [...container.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Registrarse con Google')
    expect(googleButton).toBeTruthy()
    flushSync(() => googleButton.click())
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Configura VITE_GOOGLE_CLIENT_ID')
    expect(await authRepository.getSession()).toBeNull()
  })

  it('passes the Google credential response to its caller without persisting it', async () => {
    let credentialCallback
    const identity = {
      initialize: jasmine.createSpy('initialize').and.callFake((options) => {
        credentialCallback = options.callback
      }),
      renderButton: jasmine.createSpy('renderButton').and.callFake((buttonContainer) => {
        buttonContainer.textContent = 'Google'
      }),
    }
    const onCredential = jasmine.createSpy('onCredential')
    window.google = { accounts: { id: identity } }

    flushSync(() => {
      root.render(createElement(GoogleAuthButton, {
        clientId: 'web-client-id.apps.googleusercontent.com',
        label: 'Ingresar con Google',
        onCredential,
      }))
    })
    await flushAsyncUpdates()

    expect(identity.initialize).toHaveBeenCalledWith(jasmine.objectContaining({
      client_id: 'web-client-id.apps.googleusercontent.com',
      auto_select: false,
    }))
    expect(identity.renderButton).toHaveBeenCalled()
    const response = { credential: 'google-id-token', select_by: 'btn' }
    flushSync(() => credentialCallback(response))
    expect(onCredential).toHaveBeenCalledOnceWith(response)
  })

  it('registers a temporary account, logs into it, and clears both password fields', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(RegisterPage)))
    })
    setFieldValue('#register-first-name', 'Cliente')
    setFieldValue('#register-last-name', 'Ejemplo')
    setFieldValue('#register-email', 'cliente-registro@example.com')
    setFieldValue('#register-phone', '+56 9 1234 5678')
    setFieldValue('#register-password', 'password-demo')
    setFieldValue('#register-confirm-password', 'password-demo')
    const terms = container.querySelector('#register-terms')
    flushSync(() => terms.click())

    submitForm()
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Cuenta creada correctamente.')
    expect(container.querySelector('#register-password').value).toBe('')
    expect(container.querySelector('#register-confirm-password').value).toBe('')
    expect(await authRepository.getSession()).toBeNull()

    flushSync(() => root.render(createElement(
      MemoryRouter,
      { key: 'temporary-account-flow' },
      createElement(LoginPage),
    )))
    setFieldValue('#login-email', 'nobody@example.com')
    setFieldValue('#login-password', 'password-demo')
    submitForm()
    await flushAsyncUpdates()
    expect(container.textContent).toContain('Correo o contraseña incorrectos.')
    expect(container.querySelector('#login-password').value).toBe('')

    setFieldValue('#login-email', 'cliente-registro@example.com')
    setFieldValue('#login-password', 'password-demo')
    submitForm()
    await flushAsyncUpdates()

    expect(await authRepository.getSession()).toEqual(jasmine.objectContaining({
      email: 'cliente-registro@example.com',
      role: 'customer',
    }))
    await authRepository.logout()
    expect(await authRepository.getSession()).toBeNull()
  })

  it('shows the temporary account on the customer profile and supports demo logout', async () => {
    await authRepository.register({
      firstName: 'Cliente',
      lastName: 'Perfil',
      email: 'cliente-perfil@example.com',
      phone: '+56 9 1234 5678',
      password: 'password-demo',
    })
    await authRepository.login({ email: 'cliente-perfil@example.com', password: 'password-demo' })
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        null,
        createElement(CartProvider, null, createElement(CustomerProfilePage)),
      ))
    })
    await flushAsyncUpdates()
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Cuenta')
    expect(container.textContent).toContain('Cliente Perfil')
    flushSync(() => container.querySelector('button[type="button"]').click())
    await flushAsyncUpdates()

    expect(await authRepository.getSession()).toBeNull()
  })

  it('lets a customer review a service after an administrator finalizes its reservation', async () => {
    await authRepository.register({
      firstName: 'Cliente',
      lastName: 'Reseña',
      email: 'cliente-resena-ui@example.com',
      phone: '+56 9 1234 5678',
      password: 'password-demo',
    })
    await authRepository.login({ email: 'cliente-resena-ui@example.com', password: 'password-demo' })
    const service = await serviceRepository.getById('kapping-gel')
    const reservation = await reservationRepository.createDemo({
      customer: {
        firstName: 'Cliente',
        lastName: 'Reseña',
        email: 'cliente-resena-ui@example.com',
        phone: '+56 9 1234 5678',
      },
      appointment: { date: '2026-12-20', time: '10:00' },
      items: [service],
      subtotal: service.price,
      discount: 0,
      total: service.price,
      paymentMethod: 'presencial',
    })
    await adminOperationRepository.updateStatus(reservation.id, 'Finalizada')
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        null,
        createElement(ServiceReviews, { serviceId: service.id }),
      ))
    })
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Deja tu reseña')
    setFieldValue('#review-comment-kapping-gel', 'Me encantó el resultado.')
    submitForm()
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Me encantó el resultado.')
    expect(container.textContent).toContain('Ya dejaste una reseña para este servicio.')
  })

  it('validates contact fields and shows a success receipt without external submission', async () => {
    spyOn(contactRepository, 'submit').and.returnValue(Promise.resolve({ id: 'contact-test' }))
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(ContactPage)))
    })

    submitForm()
    expect(container.textContent).toContain('Ingresa tu nombre.')
    expect(container.textContent).toContain('Escribe tu mensaje.')
    expect(contactRepository.submit).not.toHaveBeenCalled()

    setFieldValue('#contact-name', ' Cliente ')
    setFieldValue('#contact-email', ' cliente@example.com ')
    setFieldValue('#contact-subject', ' Consulta ')
    setFieldValue('#contact-message', ' Quiero conocer más detalles. ')
    submitForm()
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(contactRepository.submit).toHaveBeenCalledWith({
      name: 'Cliente',
      email: 'cliente@example.com',
      subject: 'Consulta',
      message: 'Quiero conocer más detalles.',
    })
    expect(container.textContent).toContain('referencia contact-test')
    expect(container.querySelector('#contact-name').value).toBe('')
  })

  it('validates checkout and creates only an in-memory request for valid input', async () => {
    await authRepository.register({
      firstName: 'Cliente',
      lastName: 'Checkout',
      email: 'cliente-checkout@example.com',
      phone: '+56 9 1234 5678',
      password: 'password-demo',
    })
    await authRepository.login({ email: 'cliente-checkout@example.com', password: 'password-demo' })
    const stockBefore = (await serviceRepository.getById('manicure-tradicional')).stock
    const createReservation = spyOn(reservationRepository, 'createDemo').and.callThrough()
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/checkout'] },
          createElement(CartProvider, null, createElement(CheckoutHarness)),
        ),
      )
    })
    await flushAsyncUpdates()
    await flushAsyncUpdates()
    flushSync(() => container.querySelector('#seed-checkout-cart').click())
    expect(container.querySelector('#checkout-first-name').value).toBe('Cliente')
    expect(container.querySelector('#checkout-last-name').value).toBe('Checkout')
    expect(container.querySelector('#checkout-email').value).toBe('cliente-checkout@example.com')
    expect(container.querySelector('#checkout-phone').value).toBe('+56 9 1234 5678')
    submitForm()
    expect(container.textContent).toContain('Selecciona una fecha.')
    expect(createReservation).not.toHaveBeenCalled()

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const appointmentDate = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-')
    setFieldValue('#checkout-date', appointmentDate)
    setFieldValue('#checkout-time', '11:30')
    flushSync(() => container.querySelector('#payment-in-studio').click())
    submitForm()
    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(createReservation).toHaveBeenCalled()
    expect(container.querySelector('#checkout-cart-count').textContent).toBe('0')
    const reservations = await reservationRepository.getAll()
    expect(reservations[reservations.length - 1].customer).toEqual(jasmine.objectContaining({
      firstName: 'Cliente',
      lastName: 'Checkout',
      email: 'cliente-checkout@example.com',
      phone: '+56 9 1234 5678',
    }))
    expect((await serviceRepository.getById('manicure-tradicional')).stock).toBe(stockBefore - 1)
  })

  it('renders an accessible modal and closes it with Escape', () => {
    const onClose = jasmine.createSpy('onClose')
    flushSync(() => {
      root.render(createElement(Modal, { open: true, title: 'Confirmar acción', onClose }, 'Contenido'))
    })

    const dialog = container.querySelector('[role="dialog"]')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy()
    flushSync(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(onClose).toHaveBeenCalled()
  })
})
