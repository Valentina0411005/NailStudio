import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AdminCategoryFormPage } from '../../src/pages/admin/AdminCategoryFormPage.jsx'
import { AdminPromotionFormPage } from '../../src/pages/admin/AdminPromotionFormPage.jsx'
import { AdminServiceFormPage } from '../../src/pages/admin/AdminServiceFormPage.jsx'
import { AdminUserFormPage } from '../../src/pages/admin/AdminUserFormPage.jsx'
import { adminUserRepository } from '../../src/services/adminUserRepository.js'
import { categoryRepository } from '../../src/services/categoryRepository.js'
import { promotionRepository } from '../../src/services/promotionRepository.js'
import { serviceRepository } from '../../src/services/serviceRepository.js'

describe('administrative form components', () => {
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
    flushSync(() => {
      container.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
  }

  function renderForm(path, element, listPath, routePath = path) {
    flushSync(() => {
      root.render(
        createElement(
          MemoryRouter,
          { initialEntries: [path] },
          createElement(
            Routes,
            null,
            createElement(Route, { path: routePath, element }),
            createElement(Route, {
              path: listPath,
              element: createElement('h1', { id: 'save-result' }, 'Cambios guardados en la lista'),
            }),
          ),
        ),
      )
    })
  }

  async function waitForSubmit() {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  it('submits a valid new service through the service repository', async () => {
    const createSpy = spyOn(serviceRepository, 'create').and.returnValue(Promise.resolve({}))
    renderForm('/admin/services/new', createElement(AdminServiceFormPage), '/admin/services')
    await waitForSubmit()

    setFieldValue('#service-name', 'Servicio de prueba')
    setFieldValue('#service-description', 'Descripción breve')
    setFieldValue('#service-full-description', 'Descripción extendida de prueba')
    setFieldValue('#service-price', '18000')
    setFieldValue('#service-duration', '45')
    setFieldValue('#service-image', '/images/service.jpg')
    submitForm()
    await waitForSubmit()

    expect(createSpy).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Servicio de prueba',
      price: 18000,
      durationMinutes: 45,
    }))
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits service edits through the service repository', async () => {
    const updateSpy = spyOn(serviceRepository, 'update').and.returnValue(Promise.resolve({}))
    const path = '/admin/services/manicure-tradicional/edit'
    renderForm(path, createElement(AdminServiceFormPage), '/admin/services', '/admin/services/:serviceId/edit')
    await waitForSubmit()

    setFieldValue('#service-price', '22000')
    submitForm()
    await waitForSubmit()

    expect(updateSpy).toHaveBeenCalledWith(
      'manicure-tradicional',
      jasmine.objectContaining({ price: 22000 }),
    )
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits a valid category through the category repository', async () => {
    const createSpy = spyOn(categoryRepository, 'create').and.returnValue(Promise.resolve({}))
    renderForm('/admin/categories/new', createElement(AdminCategoryFormPage), '/admin/categories')
    await waitForSubmit()

    setFieldValue('#category-name', 'Categoría de prueba')
    setFieldValue('#category-description', 'Descripción de categoría')
    submitForm()
    await waitForSubmit()

    expect(createSpy).toHaveBeenCalledWith({
      name: 'Categoría de prueba',
      description: 'Descripción de categoría',
    })
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits category edits through the category and service repositories', async () => {
    const updatedCategory = {
      id: 'manicure',
      name: 'Manicure actualizado',
      description: 'Descripción actualizada',
    }
    const updateSpy = spyOn(categoryRepository, 'update').and.returnValue(Promise.resolve(updatedCategory))
    const updateServiceCategory = spyOn(serviceRepository, 'updateCategoryName').and.returnValue(Promise.resolve())
    const path = '/admin/categories/manicure/edit'
    renderForm(path, createElement(AdminCategoryFormPage), '/admin/categories', '/admin/categories/:categoryId/edit')
    await waitForSubmit()

    setFieldValue('#category-name', updatedCategory.name)
    submitForm()
    await waitForSubmit()

    expect(updateSpy).toHaveBeenCalledWith('manicure', jasmine.objectContaining({
      name: updatedCategory.name,
    }))
    expect(updateServiceCategory).toHaveBeenCalledWith('manicure', updatedCategory.name)
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits a valid user through the user repository', async () => {
    const createSpy = spyOn(adminUserRepository, 'create').and.returnValue(Promise.resolve({}))
    renderForm('/admin/users/new', createElement(AdminUserFormPage), '/admin/users')
    await waitForSubmit()

    setFieldValue('#user-name', 'Usuario de prueba')
    setFieldValue('#user-email', 'usuario@example.com')
    setFieldValue('#user-phone', '+56 9 1234 5678')
    setFieldValue('#user-password', 'securepass123')
    submitForm()
    await waitForSubmit()

    expect(createSpy).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Usuario de prueba',
      email: 'usuario@example.com',
      role: 'customer',
      password: 'securepass123',
    }))
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits user edits through the user repository', async () => {
    const updateSpy = spyOn(adminUserRepository, 'update').and.returnValue(Promise.resolve({}))
    const path = '/admin/users/user-admin-demo/edit'
    renderForm(path, createElement(AdminUserFormPage), '/admin/users', '/admin/users/:userId/edit')
    await waitForSubmit()

    setFieldValue('#user-name', 'Administración actualizada')
    submitForm()
    await waitForSubmit()

    expect(updateSpy).toHaveBeenCalledWith(
      'user-admin-demo',
      jasmine.objectContaining({ name: 'Administración actualizada' }),
    )
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits a valid promotion through the promotion repository', async () => {
    const createSpy = spyOn(promotionRepository, 'create').and.returnValue(Promise.resolve({}))
    renderForm('/admin/promotions/new', createElement(AdminPromotionFormPage), '/admin/promotions')
    await waitForSubmit()

    setFieldValue('#promotion-name', 'Oferta de prueba')
    setFieldValue('#promotion-image', '/images/promotion.jpg')
    setFieldValue('#promotion-original-price', '22000')
    setFieldValue('#promotion-price', '18000')
    setFieldValue('#promotion-start', '2027-01-01')
    setFieldValue('#promotion-end', '2027-12-31')
    setFieldValue('#promotion-description', 'Descripción de la oferta')
    const serviceCheckbox = container.querySelector('.promotion-service-option input[type="checkbox"]')
    flushSync(() => serviceCheckbox.click())
    submitForm()
    await waitForSubmit()

    expect(createSpy).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Oferta de prueba',
      originalPrice: 22000,
      promotionalPrice: 18000,
      serviceDiscounts: jasmine.objectContaining({ 'manicure-tradicional': 5 }),
    }))
    expect(container.querySelector('#save-result')).toBeTruthy()
  })

  it('submits promotion edits through the promotion repository', async () => {
    const updateSpy = spyOn(promotionRepository, 'update').and.returnValue(Promise.resolve({}))
    const path = '/admin/promotions/momento-manicure/edit'
    renderForm(path, createElement(AdminPromotionFormPage), '/admin/promotions', '/admin/promotions/:promotionId/edit')
    await waitForSubmit()

    setFieldValue('#promotion-name', 'Momento actualizado')
    submitForm()
    await waitForSubmit()

    expect(updateSpy).toHaveBeenCalledWith(
      'momento-manicure',
      jasmine.objectContaining({ name: 'Momento actualizado' }),
    )
    expect(container.querySelector('#save-result')).toBeTruthy()
  })
})
