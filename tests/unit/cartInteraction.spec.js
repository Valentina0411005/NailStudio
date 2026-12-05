import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { useCart } from '../../src/hooks/useCart.js'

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
})
