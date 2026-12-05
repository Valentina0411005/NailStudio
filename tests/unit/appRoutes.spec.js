import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MemoryRouter } from 'react-router-dom'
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
    expect(container.textContent).not.toContain('Cuidado profesional para tus manos y pies')
  })
})
