import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../../src/contexts/CartContext.jsx'
import { AdminRoleProvider } from '../../src/contexts/AdminRoleContext.jsx'
import { authRepository } from '../../src/services/authRepository.js'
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
    expect(container.querySelector('.admin-sidebar a[href="/admin/messages"]')).not.toBeNull()
  })

  it('shows the upcoming appointment schedule and monthly sales on the dashboard', async () => {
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

    expect(container.textContent).toContain('Próximas reservas')
    expect(container.textContent).toContain('Ventas del mes')
    expect(container.querySelector('.admin-dashboard-appointments tbody tr')).not.toBeNull()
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

    const roleSelector = container.querySelector('[aria-label="Cambiar rol"]')
    roleSelector.value = 'seller'
    flushSync(() => roleSelector.dispatchEvent(new Event('change', { bubbles: true })))

    expect(container.textContent).toContain('Acceso limitado')
    expect(container.querySelector('a[href="/admin/services"]')).not.toBeNull()
    expect(container.querySelector('a[href="/admin/users"]')).toBeNull()
    expect(container.querySelector('a[href="/admin/messages"]')).toBeNull()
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

    const roleSelector = container.querySelector('[aria-label="Cambiar rol"]')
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

    const editRoleSelector = container.querySelector('[aria-label="Cambiar rol"]')
    editRoleSelector.value = 'seller'
    flushSync(() => editRoleSelector.dispatchEvent(new Event('change', { bubbles: true })))
    expect(container.textContent).toContain('Acceso limitado')
    expect(container.textContent).not.toContain('Editar servicio')
  })

  it('shows the signed-in customer name in the header', async () => {
    spyOn(authRepository, 'getSession').and.returnValue(Promise.resolve({
      firstName: 'Ana',
      fullName: 'Ana Ejemplo',
      email: 'ana@example.com',
    }))
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/'] },
          createElement(CartProvider, null, createElement(AppRoutes)),
        ),
      )
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})

    expect(container.querySelector('.header-account-link').textContent.trim()).toBe('Hola, Ana')
    expect(container.querySelector('.header-login-button')).toBeNull()
  })

  it('renders public navigation, guest login, and expands the mobile menu', async () => {
    spyOn(authRepository, 'getSession').and.returnValue(Promise.resolve(null))
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: ['/'] },
          createElement(CartProvider, null, createElement(AppRoutes)),
        ),
      )
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})

    expect(container.querySelector('.store-nav-desktop a[href="/services"]')).not.toBeNull()
    expect(container.querySelector('.store-nav-desktop a[href="/contact"]')).not.toBeNull()
    expect(container.querySelector('.header-login-button').textContent.trim()).toBe('Iniciar sesión')

    const menuButton = container.querySelector('.mobile-menu-toggle')
    flushSync(() => menuButton.click())

    expect(menuButton.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelector('.store-nav-mobile').hidden).toBe(false)
  })
})
