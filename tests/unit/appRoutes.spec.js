import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { AppRoutes } from '../../src/routes/AppRoutes.jsx'

describe('AppRoutes', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    flushSync(() => root.unmount())
    container.remove()
  })

  it('renders the administrative route separately from the public store', () => {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/admin'] },
          createElement(AppRoutes),
        ),
      )
    })

    expect(container.textContent).toContain('Panel administrativo')
    expect(container.textContent).not.toContain('La belleza está en cada')
  })

  it('renders public navigation and expands the mobile menu', () => {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/'] },
          createElement(CartProvider, null, createElement(AppRoutes)),
        ),
      )
    })

    expect(container.querySelector('.store-nav-desktop a[href="/#services"]')).not.toBeNull()
    expect(container.querySelector('.store-nav-desktop a[href="/#contact"]')).not.toBeNull()

    const menuButton = container.querySelector('.mobile-menu-toggle')
    flushSync(() => menuButton.click())

    expect(menuButton.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelector('.store-nav-mobile').hidden).toBe(false)
  })
})
