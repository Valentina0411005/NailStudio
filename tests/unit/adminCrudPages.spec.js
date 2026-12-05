import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
import { AdminRoleProvider } from '../../src/contexts/AdminRoleContext.jsx'
import { AdminPromotionsPage } from '../../src/pages/admin/AdminPromotionsPage.jsx'
import { AdminServicesPage } from '../../src/pages/admin/AdminServicesPage.jsx'
import { AdminUsersPage } from '../../src/pages/admin/AdminUsersPage.jsx'
import { adminUserRepository } from '../../src/services/adminUserRepository.js'
import { promotionRepository } from '../../src/services/promotionRepository.js'

describe('administrative CRUD pages', () => {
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

  async function waitForData() {
    await new Promise((resolve) => setTimeout(resolve, 0))
    flushSync(() => {})
  }

  function clickButton(label) {
    const button = [...container.querySelectorAll('button')]
      .find((candidate) => candidate.textContent.trim() === label)
    expect(button).toBeTruthy()
    flushSync(() => button.click())
  }

  function setFieldValue(selector, value) {
    const field = container.querySelector(selector)
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')
    descriptor.set.call(field, value)
    flushSync(() => {
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  it('filters service tables by text and category', async () => {
    flushSync(() => {
      root.render(createElement(
        MemoryRouter,
        null,
        createElement(AdminRoleProvider, null, createElement(AdminServicesPage)),
      ))
    })
    await waitForData()

    setFieldValue('#service-search', 'Nail art')
    expect(container.querySelectorAll('tbody tr').length).toBe(1)
    setFieldValue('#service-category-filter', 'pedicure')
    expect(container.querySelectorAll('tbody tr').length).toBe(0)
    setFieldValue('#service-search', '')
    setFieldValue('#service-category-filter', '')
    expect(container.querySelectorAll('tbody tr').length).toBe(12)
  })

  it('filters user tables by text, role, and status', async () => {
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(AdminUsersPage)))
    })
    await waitForData()

    setFieldValue('#user-search', 'Camila')
    expect(container.querySelectorAll('tbody tr').length).toBe(1)
    setFieldValue('#user-role-filter', 'seller')
    expect(container.querySelectorAll('tbody tr').length).toBe(0)
    setFieldValue('#user-search', '')
    setFieldValue('#user-role-filter', 'customer')
    setFieldValue('#user-status-filter', 'Inactivo')
    expect(container.querySelectorAll('tbody tr').length).toBe(1)
    expect(container.textContent).toContain('Camila Ejemplo')
  })

  it('requires confirmation and delegates user deletion to its repository', async () => {
    const deleteSpy = spyOn(adminUserRepository, 'delete').and.returnValue(Promise.resolve(true))
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(AdminUsersPage)))
    })
    await waitForData()

    const userRow = [...container.querySelectorAll('tr')]
      .find((row) => row.textContent.includes('Administración Demo'))
    expect(userRow).toBeTruthy()
    flushSync(() => [...userRow.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Eliminar').click())
    expect(container.querySelector('[role="dialog"]')).toBeTruthy()

    clickButton('Cancelar')
    expect(deleteSpy).not.toHaveBeenCalled()

    flushSync(() => [...userRow.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Eliminar').click())
    clickButton('Confirmar eliminación')
    await waitForData()
    expect(deleteSpy).toHaveBeenCalledOnceWith('user-admin-demo')
  })

  it('requires confirmation and delegates promotion deletion to its repository', async () => {
    const deleteSpy = spyOn(promotionRepository, 'delete').and.returnValue(Promise.resolve(true))
    flushSync(() => {
      root.render(createElement(MemoryRouter, null, createElement(AdminPromotionsPage)))
    })
    await waitForData()

    const promotionRow = [...container.querySelectorAll('tr')]
      .find((row) => row.textContent.includes('Momento manicure'))
    expect(promotionRow).toBeTruthy()
    flushSync(() => [...promotionRow.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Eliminar').click())
    expect(container.querySelector('[role="dialog"]')).toBeTruthy()

    clickButton('Confirmar eliminación')
    await waitForData()
    expect(deleteSpy).toHaveBeenCalledOnceWith('momento-manicure')
  })
})
