import { useEffect, useRef } from 'react'

export function Modal({ open, title, onClose, children, labelledBy = 'studio-modal-title' }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const previousFocus = document.activeElement
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.body.classList.add('modal-open')
    document.addEventListener('keydown', handleKeyDown)
    closeButtonRef.current?.focus()

    return () => {
      document.body.classList.remove('modal-open')
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [open, onClose])

  if (!open) {
    return null
  }

  return (
    <div
      className="studio-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        className="studio-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <header className="studio-modal-header">
          <h2 id={labelledBy}>{title}</h2>
          <button
            ref={closeButtonRef}
            className="modal-close-button"
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </header>
        <div className="studio-modal-body">{children}</div>
      </section>
    </div>
  )
}
