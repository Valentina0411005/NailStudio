import { useCallback, useState } from 'react'
import { AdminFeedback } from '../../components/admin/AdminFeedback.jsx'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { contactRepository } from '../../services/contactRepository.js'

function formatSubmittedAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible'
  return date.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })
}

export function AdminContactMessagesPage() {
  const [search, setSearch] = useState('')
  const loadMessages = useCallback(async () => {
    const messages = await contactRepository.getSubmissions()
    if (!Array.isArray(messages)) {
      throw new Error('El servidor devolvió una lista de mensajes no válida.')
    }
    return [...messages].sort((left, right) => (
      new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime()
    ))
  }, [])
  const { data: messages, isLoading, error } = useAsyncData(loadMessages)
  const filteredMessages = (messages || []).filter((message) => (
    `${message.name} ${message.email} ${message.subject} ${message.message}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ))

  return (
    <>
      <AdminPageHeader
        title="Mensajes de contacto"
        description="Consultas recibidas desde el formulario de contacto."
      />
      <AdminFeedback isLoading={isLoading} error={error}>
        <div className="admin-filter-bar">
          <div className="admin-filter-field">
            <label htmlFor="contact-message-search">Buscar mensajes</label>
            <input
              className="form-control"
              id="contact-message-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nombre, correo, asunto o mensaje"
              type="search"
              value={search}
            />
          </div>
        </div>
        {filteredMessages.length === 0 ? (
          <p className="admin-empty-message">
            {search ? 'No hay mensajes que coincidan con la búsqueda.' : 'Todavía no hay mensajes de contacto.'}
          </p>
        ) : (
          <div className="admin-contact-message-list">
            {filteredMessages.map((message) => (
              <article className="admin-panel-card admin-contact-message" key={message.id}>
                <header className="admin-contact-message-heading">
                  <div>
                    <p>{formatSubmittedAt(message.submittedAt)}</p>
                    <h2>{message.subject}</h2>
                  </div>
                  <span>#{message.id}</span>
                </header>
                <p className="admin-contact-message-body">{message.message}</p>
                <dl className="admin-contact-message-details">
                  <div><dt>Nombre</dt><dd>{message.name}</dd></div>
                  <div><dt>Correo</dt><dd><a href={`mailto:${message.email}`}>{message.email}</a></dd></div>
                  <div>
                    <dt>Teléfono</dt>
                    <dd>
                      {message.phone
                        ? <a href={`tel:${message.phone}`}>{message.phone}</a>
                        : 'No indicado'}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </AdminFeedback>
    </>
  )
}
