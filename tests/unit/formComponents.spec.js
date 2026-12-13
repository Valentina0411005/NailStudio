import { createElement, Fragment } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Modal } from '../../src/components/ui/Modal.jsx'
import { ServiceCard } from '../../src/components/ServiceCard.jsx'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { CustomerProfilePage } from '../../src/pages/customer/CustomerProfilePage.jsx'
import { StoreHomePage } from '../../src/pages/store/StoreHomePage.jsx'
import { AppRoutes } from '../../src/routes/AppRoutes.jsx'
import { LoginPage } from '../../src/pages/customer/LoginPage.jsx'
import { PasswordRecoveryPage } from '../../src/pages/customer/PasswordRecoveryPage.jsx'
import { PasswordResetPage } from '../../src/pages/customer/PasswordResetPage.jsx'
import { RegisterPage } from '../../src/pages/customer/RegisterPage.jsx'
import { ContactPage } from '../../src/pages/store/ContactPage.jsx'
import { CheckoutPage } from '../../src/pages/store/CheckoutPage.jsx'
import { OffersPage } from '../../src/pages/store/OffersPage.jsx'
import { authRepository } from '../../src/services/authRepository.js'
import { contactRepository } from '../../src/services/contactRepository.js'
import { promotionRepository } from '../../src/services/promotionRepository.js'
import { reservationRepository } from '../../src/services/reservationRepository.js'
import { apiConfig } from '../../src/services/apiConfig.js'
import { useCart } from '../../src/hooks/useCart.js'

function CheckoutHarness() {
  const { items, addItem } = useCart()
  const location = useLocation()
  return createElement(
    Fragment,
    null,
    createElement('button', {
      id: 'seed-checkout-cart',
      onClick: () => addItem({
        id: 'demo-service',
        name: 'Manicure',
        price: 18000,
        durationMinutes: 45,
      }),
    }, 'Agregar servicio'),
    createElement('output', { id: 'checkout-cart-count' }, String(items.length)),
    createElement('output', { id: 'checkout-path' }, location.pathname),
    createElement(AppRoutes),
  )
}

function OffersHarness() {
  const { items } = useCart()
  const location = useLocation()
  return createElement(
    Fragment,
    null,
    createElement(OffersPage),
    createElement('output', { id: 'offer-cart-count' }, String(items.length)),
    createElement('output', { id: 'offer-path' }, `${location.pathname}${location.search}`),
  )
}

function ServiceCardHarness({ service, promotion }) {
  const { items } = useCart()
  const location = useLocation()
  return createElement(
    Fragment,
    null,
    createElement(ServiceCard, { service, promotion }),
    createElement('output', { id: 'offer-cart-count' }, String(items.length)),
    createElement('output', { id: 'offer-path' }, `${location.pathname}${location.search}`),
  )
}

describe('form and modal components', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await authRepository.logout()
    flushSync(() => root.unmount())
    container.remove()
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
  })

  it('renders active promotions returned by the shared promotion repository', async () => {
    spyOn(promotionRepository, 'getAll').and.resolveTo([{
      id: 'special-manicure',
      name: 'Manicure especial',
      description: 'Una oferta especial.',
      image: '/manicure.jpg',
      originalPrice: 22000,
      promotionalPrice: 18000,
      discountPercent: 18,
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'Activa',
      serviceDiscounts: {
        'reparacion-unas': 5,
        'kapping-gel': 15,
        'manicure-rusa': 15,
        'nail-art': 5,
        'unas-polygel': 20,
      },
    }])

    flushSync(() => {
      root.render(createElement(
        CartProvider,
        null,
        createElement(
          MemoryRouter,
          null,
          createElement(Routes, null, createElement(Route, {
            path: '*',
            element: createElement(OffersHarness),
          })),
        ),
      ))
    })
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Manicure especial')
    expect(container.textContent).toContain('Una oferta especial.')
    expect(container.textContent).toContain('Reparación de uñas')
    expect(container.textContent).toContain('Agregar al carro')
    expect(container.querySelectorAll('.promotion-service-card').length).toBe(5)

    flushSync(() => container.querySelector('.promotion-service-card button').click())
    await flushAsyncUpdates()
    expect(container.querySelector('#offer-cart-count').textContent).toBe('1')
    expect(container.querySelector('#offer-path').textContent)
      .toMatch(/^\/cart\?promotionId=special-manicure&serviceId=(reparacion-unas|kapping-gel|manicure-rusa|nail-art|unas-polygel)$/)
  })

  it('explains when there are no active promotions', async () => {
    spyOn(promotionRepository, 'getAll').and.resolveTo([])

    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(OffersPage)))
    })
    await flushAsyncUpdates()

    expect(container.textContent).toContain('No hay ofertas disponibles')
  })

  it('adds the chosen offer service to checkout and displays its service discount', async () => {
    flushSync(() => {
      root.render(createElement(
        CartProvider,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: ['/checkout?promotionId=momento-manicure&serviceId=manicure-rusa'] },
          createElement(CheckoutPage),
        ),
      ))
    })
    await flushAsyncUpdates()
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Oferta “Momento manicure” aplicada: 15% de descuento en Manicure rusa.')
    expect(container.textContent).toContain('$25.500')
  })

  it('shows the discounted service price in the catalog card and adds it to the cart with the offer', async () => {
    const service = {
      id: 'kapping-gel',
      name: 'Kapping gel',
      description: 'Refuerzo de uñas.',
      image: '/images/manicure-detail.jpg',
      price: 28000,
      durationMinutes: 90,
      categoryName: 'Manicure',
      status: 'Disponible',
    }
    const promotion = {
      id: 'special-manicure',
      serviceDiscounts: { 'kapping-gel': 15 },
    }

    flushSync(() => {
      root.render(createElement(
        CartProvider,
        null,
        createElement(
          MemoryRouter,
          null,
          createElement(Routes, null, createElement(Route, {
            path: '*',
            element: createElement(ServiceCardHarness, { service, promotion }),
          })),
        ),
      ))
    })

    expect(container.querySelector('.service-product-price s').textContent).toContain('28.000')
    expect(container.querySelector('.service-product-price strong').textContent).toContain('23.800')
    expect(container.querySelector('.service-product-price span').textContent).toContain('15%')
    flushSync(() => container.querySelector('.service-product-actions button').click())
    await flushAsyncUpdates()
    expect(container.querySelector('#offer-cart-count').textContent).toBe('1')
    expect(container.querySelector('#offer-path').textContent)
      .toBe('/cart?promotionId=special-manicure&serviceId=kapping-gel')
  })

  it('offers email and password sign-in without a Google option', () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(LoginPage)))
    })

    expect(container.textContent).toContain('Iniciar sesión')
    expect(container.textContent).not.toContain('Google')
  })

  it('sends a password recovery request and tells the user to check their email', async () => {
    const requestPasswordReset = spyOn(authRepository, 'requestPasswordReset').and.resolveTo()
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(PasswordRecoveryPage)))
    })
    setFieldValue('#recovery-email', 'cliente@gmail.com')
    submitForm()
    await flushAsyncUpdates()

    expect(requestPasswordReset).toHaveBeenCalledWith({ email: 'cliente@gmail.com' })
    expect(container.textContent).toContain('Si el correo está registrado')
  })

  it('resets the password using the token from the email link', async () => {
    const resetPassword = spyOn(authRepository, 'resetPassword').and.resolveTo()
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/account/reset-password?token=reset-token'] },
        createElement(PasswordResetPage),
      ))
    })
    setFieldValue('#reset-password', 'newpass')
    setFieldValue('#reset-confirm-password', 'newpass')
    submitForm()
    await flushAsyncUpdates()

    expect(resetPassword).toHaveBeenCalledWith({ token: 'reset-token', password: 'newpass' })
    expect(container.textContent).toContain('Tu contraseña fue actualizada')
  })

  it('offers password-based registration without a Google option', () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(RegisterPage)))
    })

    expect(container.textContent).toContain('Crear cuenta')
    expect(container.textContent).not.toContain('Google')
  })

  it('registers a temporary account, logs into it, and clears both password fields', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(RegisterPage)))
    })
    setFieldValue('#register-first-name', 'Cliente')
    setFieldValue('#register-last-name', 'Ejemplo')
    setFieldValue('#register-email', 'cliente-registro@gmail.com')
    setFieldValue('#register-phone', '+56 9 1234 5678')
    setFieldValue('#register-address', 'Av. Vicuña 123')
    setFieldValue('#register-region', 'Región Metropolitana de Santiago')
    setFieldValue('#register-commune', 'La Florida')
    setFieldValue('#register-password', 'demo123')
    setFieldValue('#register-confirm-password', 'demo123')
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
    setFieldValue('#login-password', 'demo123')
    submitForm()
    await flushAsyncUpdates()
    expect(container.textContent).toContain('Correo o contraseña incorrectos.')
    expect(container.querySelector('#login-password').value).toBe('')

    setFieldValue('#login-email', 'cliente-registro@gmail.com')
    setFieldValue('#login-password', 'demo123')
    submitForm()
    await flushAsyncUpdates()

    expect(await authRepository.getSession()).toEqual(jasmine.objectContaining({
      email: 'cliente-registro@gmail.com',
      role: 'customer',
    }))
    await authRepository.logout()
    expect(await authRepository.getSession()).toBeNull()
  })

  it('shows the temporary account on the customer profile and supports demo logout', async () => {
    await authRepository.register({
      firstName: 'Cliente',
      lastName: 'Perfil',
      email: 'cliente-perfil@gmail.com',
      phone: '+56 9 1234 5678',
      password: 'demo123',
    })
    await authRepository.login({ email: 'cliente-perfil@gmail.com', password: 'demo123' })
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(CustomerProfilePage)))
    })
    await flushAsyncUpdates()
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Cuenta')
    expect(container.textContent).toContain('Cliente Perfil')
    flushSync(() => container.querySelector('button[type="button"]').click())
    await flushAsyncUpdates()

    expect(await authRepository.getSession()).toBeNull()
  })

  it('does not request private reservations for a signed-out demo profile', async () => {
    const getReservations = spyOn(reservationRepository, 'getByCustomerEmail').and.resolveTo([])
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(CustomerProfilePage)))
    })
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Mi perfil')
    expect(getReservations).not.toHaveBeenCalled()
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
    setFieldValue('#contact-phone', ' +56 9 1234 5678 ')
    setFieldValue('#contact-subject', ' Consulta ')
    setFieldValue('#contact-message', ' Quiero conocer más detalles. ')
    submitForm()
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(contactRepository.submit).toHaveBeenCalledWith({
      name: 'Cliente',
      email: 'cliente@example.com',
      phone: '+56 9 1234 5678',
      subject: 'Consulta',
      message: 'Quiero conocer más detalles.',
    })
    expect(container.textContent).toContain('referencia contact-test')
    expect(container.querySelector('#contact-name').value).toBe('')
  })

  it('keeps checkout on Flow and never creates a demonstration request', async () => {
    const createReservation = spyOn(reservationRepository, 'createDemo').and.callThrough()
    spyOn(authRepository, 'getSession').and.resolveTo(null)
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
    flushSync(() => container.querySelector('#seed-checkout-cart').click())
    await flushAsyncUpdates()

    expect(container.textContent).toContain('Pago en línea')
    expect(container.textContent).not.toContain('Modo de demostración')
    if (apiConfig.dataSource === 'rest') {
      expect(container.textContent).not.toContain('La pasarela no está conectada')
      expect(container.querySelector('button[type="submit"]').disabled).toBeFalse()
    } else {
      expect(container.textContent).toContain('La pasarela no está conectada')
      expect(container.querySelector('button[type="submit"]').disabled).toBeTrue()
    }
    expect(createReservation).not.toHaveBeenCalled()
  })

  it('prefills checkout contact details from the signed-in customer and asks for an appointment slot', async () => {
    await authRepository.register({
      firstName: 'Ana',
      lastName: 'Cliente',
      email: 'ana.cliente@gmail.com',
      phone: '+56 9 1234 5678',
      password: 'pass1234',
    })
    await authRepository.login({ email: 'ana.cliente@gmail.com', password: 'pass1234' })
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/checkout'] },
        createElement(CartProvider, null, createElement(CheckoutHarness)),
      ))
    })
    flushSync(() => container.querySelector('#seed-checkout-cart').click())
    await flushAsyncUpdates()

    expect(container.querySelector('#checkout-first-name').value).toBe('Ana')
    expect(container.querySelector('#checkout-last-name').value).toBe('Cliente')
    expect(container.querySelector('#checkout-email').value).toBe('ana.cliente@gmail.com')
    expect(container.querySelector('#checkout-phone').value).toBe('+56 9 1234 5678')
    expect(container.textContent).toContain('Agenda tu servicio')
    expect(container.textContent).toContain('Fecha del servicio')
    expect(container.textContent).toContain('Hora del servicio')
    expect(container.textContent).not.toContain('despacho')
    expect(container.textContent).not.toContain('entrega')
  })

  it('renders occupied appointment times disabled in the checkout selector', async () => {
    spyOn(reservationRepository, 'getAvailability').and.resolveTo([
      { time: '10:00', available: false },
      { time: '11:30', available: true },
      { time: '13:00', available: true },
      { time: '15:00', available: true },
      { time: '16:30', available: true },
    ])
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/checkout'] },
        createElement(CartProvider, null, createElement(CheckoutHarness)),
      ))
    })
    flushSync(() => container.querySelector('#seed-checkout-cart').click())
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    setFieldValue('#checkout-date', [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-'))
    await flushAsyncUpdates()

    const occupied = container.querySelector('#checkout-time option[value="10:00"]')
    expect(occupied.disabled).toBeTrue()
    expect(occupied.textContent).toContain('Ocupada')
    expect(container.querySelector('#checkout-time option[value="11:30"]').disabled).toBeFalse()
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
