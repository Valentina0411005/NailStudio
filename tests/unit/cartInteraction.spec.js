import { createElement, Fragment } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { useCart } from '../../src/hooks/useCart.js'
import { ServiceSelectionButton } from '../../src/components/ServiceSelectionButton.jsx'
import { PromotionCard } from '../../src/components/PromotionCard.jsx'
import { StoreHeader } from '../../src/components/StoreHeader.jsx'
import { authRepository } from '../../src/services/authRepository.js'

const serviceFixture = {
  id: 'manicure',
  name: 'Manicure',
  price: 18000,
  durationMinutes: 45,
}

const promotionFixture = {
  id: 'spring-offer',
  name: 'Oferta de primavera',
  status: 'Activa',
  serviceDiscounts: { manicure: 20 },
}

function CartHarness() {
  const { items, total, discount, addItem, removeItem, setDemoDiscount } = useCart()

  return createElement(
    'section',
    null,
    createElement('button', { id: 'add-manicure', onClick: () => addItem({ id: 'manicure', name: 'Manicure', price: 18000 }) }, 'Agregar manicure'),
    createElement('button', { id: 'add-pedicure', onClick: () => addItem({ id: 'pedicure', name: 'Pedicure', price: 26000 }) }, 'Agregar pedicure'),
    createElement('button', { id: 'apply-discount', onClick: () => setDemoDiscount(true) }, 'Aplicar descuento'),
    createElement('button', { id: 'remove-pedicure', onClick: () => removeItem('pedicure') }, 'Quitar pedicure'),
    createElement('output', { id: 'item-count' }, String(items.length)),
    createElement('output', { id: 'discount-total' }, String(discount)),
    createElement('output', { id: 'cart-total' }, String(total)),
  )
}

function ReservationSelectionHarness() {
  return createElement(
    Fragment,
    null,
    createElement(StoreHeader),
    createElement(ServiceSelectionButton, { service: serviceFixture }),
  )
}

function LocationOutput() {
  const location = useLocation()
  return createElement('output', { id: 'current-location' }, `${location.pathname}${location.search}`)
}

function CartPromotionOutput() {
  const { items } = useCart()
  return createElement('output', { id: 'cart-promotion' }, items[0]?.promotionId || '')
}

describe('cart interactions', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    flushSync(() => {
      root.render(createElement(CartProvider, null, createElement(CartHarness)))
    })
  })

  afterEach(() => {
    flushSync(() => root.unmount())
    container.remove()
  })

  it('adds unique items, applies the demo discount, and recalculates after removal', () => {
    flushSync(() => {
      container.querySelector('#add-manicure').click()
      container.querySelector('#add-manicure').click()
      container.querySelector('#add-pedicure').click()
    })
    expect(container.querySelector('#item-count').textContent).toBe('2')
    expect(container.querySelector('#cart-total').textContent).toBe('44000')

    flushSync(() => container.querySelector('#apply-discount').click())
    expect(container.querySelector('#discount-total').textContent).toBe('4400')
    expect(container.querySelector('#cart-total').textContent).toBe('39600')

    flushSync(() => container.querySelector('#remove-pedicure').click())
    expect(container.querySelector('#item-count').textContent).toBe('1')
    expect(container.querySelector('#discount-total').textContent).toBe('1800')
    expect(container.querySelector('#cart-total').textContent).toBe('16200')
  })

  it('uses reservation language for service selection and the header action', () => {
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        null,
        createElement(CartProvider, null, createElement(ReservationSelectionHarness)),
      ))
    })

    expect(container.textContent).toContain('Reservas')
    const reserveButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent.includes('Reservar'))
    expect(reserveButton).not.toBeNull()
    flushSync(() => reserveButton.click())
    expect(container.textContent).toContain('Quitar de la reserva')

    flushSync(() => container.querySelector('.header-cart-button').click())
    expect(container.querySelector('[role="dialog"] h2').textContent).toBe('Mis reservas (1)')
    expect(container.textContent).toContain('Ver reservas')
  })

  it('adds promotional services without navigating away and keeps the offer for checkout', async () => {
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        { initialEntries: ['/offers'] },
        createElement(
          CartProvider,
          null,
          createElement(
            Fragment,
            null,
            createElement(StoreHeader),
            createElement(LocationOutput),
            createElement(CartPromotionOutput),
            createElement(PromotionCard, {
              promotion: promotionFixture,
              services: [serviceFixture],
            }),
          ),
        ),
      ))
    })

    flushSync(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent.includes('Agregar al carro'))
        .click()
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})

    expect(container.querySelector('#current-location').textContent).toBe('/offers')
    expect(container.querySelector('.header-cart-button .cart-count').textContent).toBe('1')
    expect(container.querySelector('#cart-promotion').textContent).toBe('spring-offer')
    expect(container.textContent).toContain('Ya está en el carro')
    flushSync(() => container.querySelector('.header-cart-button').click())
    const checkoutLink = container.querySelector('.cart-modal-actions a[href^="/checkout"]')
    expect(checkoutLink.getAttribute('href')).toBe('/checkout?promotionId=spring-offer&serviceId=manicure')
  })

  it('shows the signed-in customer name in the store header after the session changes', async () => {
    const getSession = spyOn(authRepository, 'getSession').and.resolveTo(null)
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        null,
        createElement(CartProvider, null, createElement(StoreHeader)),
      ))
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})
    expect(container.textContent).toContain('Iniciar sesión')

    getSession.and.resolveTo({
      fullName: 'Ana Pérez',
      role: 'customer',
    })
    window.dispatchEvent(new Event('nailstudio:session-change'))
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})

    const accountLink = Array.from(container.querySelectorAll('a'))
      .find((link) => link.textContent.trim() === 'Ana Pérez')
    expect(accountLink).toBeTruthy()
    expect(accountLink.getAttribute('href')).toBe('/account/profile')
  })
})
