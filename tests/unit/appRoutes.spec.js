import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { AdminRoleProvider } from '../../src/contexts/AdminRoleContext.jsx'
import { AdminRoleContext } from '../../src/contexts/adminRoleContext.js'
import { AppRoutes } from '../../src/routes/AppRoutes.jsx'
import { authRepository } from '../../src/services/authRepository.js'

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

  function renderAdmin(route, role) {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: [route] },
          createElement(
            AdminRoleContext.Provider,
            {
              value: {
                role,
                user: { name: 'Usuario de prueba', role },
                isLoading: false,
                logout: async () => {},
              },
            },
            createElement(AppRoutes),
          ),
        ),
      )
    })
  }

  it('renders the administrative route separately from the public store', () => {
    renderAdmin('/admin', 'administrator')

    expect(container.textContent).toContain('Panel administrativo')
    expect(container.textContent).not.toContain('La belleza está en cada')
    expect(container.querySelector('[aria-label="Cambiar rol"]')).toBeNull()
  })

  it('limits seller navigation and blocks administrator-only pages using the authenticated role', () => {
    renderAdmin('/admin/users', 'seller')

    expect(container.textContent).toContain('Acceso limitado')
    expect(container.querySelector('a[href="/admin/services"]')).not.toBeNull()
    expect(container.querySelector('a[href="/admin/users"]')).toBeNull()
  })

  it('blocks sellers from opening service creation and edit routes directly', () => {
    renderAdmin('/admin/services/new', 'seller')
    expect(container.textContent).toContain('Acceso limitado')
    expect(container.textContent).not.toContain('Crear servicio')

    flushSync(() => {
      root.unmount()
      container.replaceChildren()
      root = createRoot(container)
    })

    renderAdmin('/admin/services/manicure/edit', 'seller')
    expect(container.textContent).toContain('Acceso limitado')
    expect(container.textContent).not.toContain('Editar servicio')
  })

  it('requires a real authenticated session for the administrative area', () => {
    renderAdmin('/admin', null)

    expect(container.textContent).toContain('Inicia sesión para continuar')
    expect(container.querySelector('a[href="/account/login"]')).not.toBeNull()
  })

  it('loads the panel role from the authenticated backend session', async () => {
    spyOn(authRepository, 'getSession').and.resolveTo({
      id: 'seller-1',
      name: 'Vendedora',
      role: 'seller',
    })
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/admin'] },
          createElement(AdminRoleProvider, null, createElement(AppRoutes)),
        ),
      )
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})

    expect(container.textContent).toContain('Espacio de vendedor')
    expect(container.querySelector('a[href="/admin/services"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Cambiar rol"]')).toBeNull()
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
