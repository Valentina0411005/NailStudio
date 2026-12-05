import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { AdminRoleProvider } from '../../src/contexts/AdminRoleContext.jsx'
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
          createElement(AdminRoleProvider, null, createElement(AppRoutes)),
        ),
      )
    })

    expect(container.textContent).toContain('Panel administrativo')
    expect(container.textContent).not.toContain('La belleza está en cada')
  })

  it('limits seller navigation and blocks administrator-only pages in the visual demo', () => {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/admin/users'] },
          createElement(AdminRoleProvider, null, createElement(AppRoutes)),
        ),
      )
    })

    const roleSelector = container.querySelector('[aria-label="Cambiar rol de demostración"]')
    roleSelector.value = 'seller'
    flushSync(() => roleSelector.dispatchEvent(new Event('change', { bubbles: true })))

    expect(container.textContent).toContain('Acceso limitado')
    expect(container.querySelector('a[href="/admin/services"]')).not.toBeNull()
    expect(container.querySelector('a[href="/admin/users"]')).toBeNull()
  })

  it('blocks sellers from opening service creation and edit routes directly', () => {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/admin/services/new'] },
          createElement(AdminRoleProvider, null, createElement(AppRoutes)),
        ),
      )
    })

    const roleSelector = container.querySelector('[aria-label="Cambiar rol de demostración"]')
    roleSelector.value = 'seller'
    flushSync(() => roleSelector.dispatchEvent(new Event('change', { bubbles: true })))
    expect(container.textContent).toContain('Acceso limitado')
    expect(container.textContent).not.toContain('Crear servicio')

    flushSync(() => {
      root.unmount()
      container.replaceChildren()
      root = createRoot(container)
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/admin/services/manicure/edit'] },
          createElement(AdminRoleProvider, null, createElement(AppRoutes)),
        ),
      )
    })

    const editRoleSelector = container.querySelector('[aria-label="Cambiar rol de demostración"]')
    editRoleSelector.value = 'seller'
    flushSync(() => editRoleSelector.dispatchEvent(new Event('change', { bubbles: true })))
    expect(container.textContent).toContain('Acceso limitado')
    expect(container.textContent).not.toContain('Editar servicio')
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

    expect(container.querySelector('.store-nav-desktop a[href="/services"]')).not.toBeNull()
    expect(container.querySelector('.store-nav-desktop a[href="/contact"]')).not.toBeNull()

    const menuButton = container.querySelector('.mobile-menu-toggle')
    flushSync(() => menuButton.click())

    expect(menuButton.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelector('.store-nav-mobile').hidden).toBe(false)
  })
})
