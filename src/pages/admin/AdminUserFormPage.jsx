import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminPageHeader } from '../../components/admin/AdminPageHeader.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { FormField } from '../../components/ui/FormField.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { useAsyncData } from '../../hooks/useAsyncData.js'
import { adminUserRepository } from '../../services/adminUserRepository.js'
import { apiConfig } from '../../services/apiConfig.js'
import { validateAdminUserForm } from '../../utils/adminValidation.js'

const blankUser = {
  name: '',
  email: '',
  phone: '',
  role: 'customer',
  status: 'Activo',
  password: '',
}

export function AdminUserFormPage() {
  const { userId } = useParams()
  const isEditing = Boolean(userId)
  const navigate = useNavigate()
  const [draftValues, setDraftValues] = useState(null)
  const [actionError, setActionError] = useState('')
  const loadUser = useCallback(
    () => userId ? adminUserRepository.getById(userId) : Promise.resolve(null),
    [userId],
  )
  const { data: user, isLoading, error } = useAsyncData(loadUser)
  const values = draftValues ?? (user ? { ...user } : blankUser)

  function updateField(event) {
    const { name, value } = event.target
    setDraftValues((current) => ({ ...(current || values), [name]: value }))
  }

  async function submitUser(event) {
    event.preventDefault()
    setActionError('')
    const validationError = validateAdminUserForm(values, {
      requirePassword: apiConfig.dataSource === 'rest' && !isEditing,
    })
    if (validationError) {
      setActionError(validationError)
      return
    }

    const userData = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      role: values.role,
      status: values.status,
      ...(apiConfig.dataSource === 'rest' && values.password ? { password: values.password } : {}),
    }
    try {
      if (isEditing) await adminUserRepository.update(userId, userData)
      else await adminUserRepository.create(userData)
      navigate('/admin/users')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isEditing ? 'Editar usuario' : 'Crear usuario'}
      />
      {isLoading && <LoadingState />}
      {error && <Alert variant="danger">No se pudo cargar el usuario: {error.message}</Alert>}
      {isEditing && !isLoading && !error && !user && <Alert variant="danger">No se encontró el usuario solicitado.</Alert>}
      {(!isEditing || user) && !isLoading && !error && (
        <form className="admin-form-card" onSubmit={submitUser} noValidate>
          {actionError && <Alert variant="danger">{actionError}</Alert>}
          <div className="admin-form-grid">
            <FormField id="user-name" name="name" label="Nombre completo" value={values.name} onChange={updateField} required />
            <FormField id="user-email" name="email" label="Correo electrónico" type="email" value={values.email} onChange={updateField} required />
            <FormField id="user-phone" name="phone" label="Teléfono" type="tel" value={values.phone} onChange={updateField} required />
            {apiConfig.dataSource === 'rest' && !isEditing && (
              <FormField
                autoComplete="new-password"
                id="user-password"
                name="password"
                label="Contraseña temporal"
                type="password"
                value={values.password}
                onChange={updateField}
                required
              />
            )}
            <div className="studio-form-field">
              <label className="form-label" htmlFor="user-role">Rol visual</label>
              <select id="user-role" name="role" className="form-select" value={values.role} onChange={updateField}>
                <option value="administrator">Administrador</option>
                <option value="seller">Vendedor</option>
                <option value="customer">Cliente</option>
              </select>
            </div>
            {isEditing && (
              <div className="studio-form-field">
                <label className="form-label" htmlFor="user-status">Estado</label>
                <select id="user-status" name="status" className="form-select" value={values.status} onChange={updateField}>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>
            )}
          </div>
          <div className="admin-inline-actions">
            <Button type="submit">{isEditing ? 'Guardar cambios' : 'Crear usuario'}</Button>
            <Link className="btn btn-outline-brand studio-button" to="/admin/users">Cancelar</Link>
          </div>
        </form>
      )}
    </>
  )
}
