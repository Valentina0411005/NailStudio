import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../../components/EmptyState.jsx'
import { ErrorState } from '../../components/ErrorState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { StatusBadge } from '../../components/ui/StatusBadge.jsx'
import { authRepository } from '../../services/authRepository.js'
import { customerRepository } from '../../services/customerRepository.js'
import { reservationRepository } from '../../services/reservationRepository.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function CustomerProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [sessionReservations, setSessionReservations] = useState([])
  const [state, setState] = useState({ kind: 'loading', error: null })

  useEffect(() => {
    let active = true
    Promise.resolve().then(async () => {
      const user = await authRepository.getSession()
      const currentProfile = user
        ? {
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            reservations: [],
          }
        : await customerRepository.getDemoProfile()
      const reservations = await reservationRepository.getByCustomerEmail(currentProfile.email)
      if (!active) return
      setProfile(currentProfile)
      setIsAuthenticated(Boolean(user))
      setSessionReservations(reservations)
      setState({ kind: 'ready', error: null })
    }).catch((error) => {
      if (active) setState({ kind: 'error', error })
    })

    return () => {
      active = false
    }
  }, [])

  async function logout() {
    try {
      await authRepository.logout()
      navigate('/account/login')
    } catch (error) {
      setState({ kind: 'error', error })
    }
  }

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Área de clientes"
        title={isAuthenticated ? 'Mi perfil de prueba' : 'Mi perfil (demostración)'}
        description={isAuthenticated
          ? 'Sesión ficticia mantenida solo en memoria hasta recargar o cerrar la aplicación.'
          : 'Información de muestra en memoria. Esta vista no representa una cuenta autenticada.'}
      />
      {state.kind === 'loading' && <LoadingState label="Cargando perfil de ejemplo..." />}
      {state.kind === 'error' && <ErrorState error={state.error} />}
      {state.kind === 'ready' && profile && (
        <div className="customer-profile-layout">
          <Card className="customer-profile-card">
            <span className="profile-monogram" aria-hidden="true">N</span>
            <div>
              <p className="profile-label">{isAuthenticated ? 'Cuenta temporal de prueba' : 'Datos de demostración'}</p>
              <h2>{profile.fullName}</h2>
              <dl className="profile-contact-details">
                <div><dt>Correo</dt><dd>{profile.email}</dd></div>
                <div><dt>Teléfono</dt><dd>{profile.phone}</dd></div>
              </dl>
              {isAuthenticated
                ? <button className="btn btn-outline-secondary" onClick={logout} type="button">Cerrar sesión de prueba</button>
                : <Link to="/account/login">Iniciar sesión de prueba</Link>}
            </div>
          </Card>

          <section className="profile-history-section">
            <h2>Historial de ejemplo</h2>
            <div className="row g-3">
              {profile.reservations.map((reservation) => (
                <div className="col-md-6" key={reservation.id}>
                  <Card className="profile-history-card">
                    <div className="profile-history-heading">
                      <h3>{reservation.serviceName}</h3>
                      <StatusBadge variant="gold">{reservation.status}</StatusBadge>
                    </div>
                    <p>{formatDate(reservation.date)}</p>
                    <strong>{formatCurrency(reservation.total)}</strong>
                  </Card>
                </div>
              ))}
            </div>
          </section>

          <section className="profile-history-section">
            <h2>Solicitudes de este perfil</h2>
            {sessionReservations.length === 0 ? (
              <p className="profile-empty-message">
                No hay solicitudes de esta sesión asociadas al correo de este perfil. <Link to="/services">Explora los servicios</Link>.
              </p>
            ) : (
              <div className="row g-3">
                {sessionReservations.map((reservation) => (
                  <div className="col-md-6" key={reservation.id}>
                    <Card className="profile-history-card">
                      <div className="profile-history-heading">
                        <h3>Solicitud {reservation.id}</h3>
                        <StatusBadge>{reservation.status}</StatusBadge>
                      </div>
                      <p>
                        {formatDate(reservation.appointment.date)} · {reservation.appointment.time}
                      </p>
                      <strong>{formatCurrency(reservation.total)}</strong>
                      <p className="profile-payment-note">{reservation.paymentStatus}</p>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
      {state.kind === 'ready' && !profile && (
        <EmptyState
          title="No hay perfil de ejemplo"
          message="No se encontró la información de demostración en memoria."
          linkTo="/"
        />
      )}
    </div>
  )
}
