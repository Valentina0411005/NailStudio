import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authRepository } from '../services/authRepository.js'
import { useCart } from '../hooks/useCart.js'
import { Alert } from './ui/Alert.jsx'
import { Button } from './ui/Button.jsx'

export function ServiceSelectionButton({ service }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { items, addItem, removeItem } = useCart()
  const [isCheckingSession, setIsCheckingSession] = useState(false)
  const [error, setError] = useState(null)
  const isSelected = items.some((item) => item.id === service.id)
  const isOutOfStock = service.stock === 0

  async function handleClick() {
    if (isSelected) {
      removeItem(service.id)
      return
    }
    if (isOutOfStock) return

    setError(null)
    setIsCheckingSession(true)
    try {
      const session = await authRepository.getSession()
      if (!session) {
        navigate('/account/login', { state: { from: location } })
        return
      }

      addItem(service)
    } catch (sessionError) {
      setError(sessionError)
    } finally {
      setIsCheckingSession(false)
    }
  }

  return (
    <>
      <Button
        variant={isSelected ? 'soft-brand' : 'brand'}
        aria-pressed={isSelected}
        disabled={isCheckingSession || (isOutOfStock && !isSelected)}
        onClick={handleClick}
      >
        {isCheckingSession
          ? 'Verificando sesión…'
          : isSelected
            ? 'Quitar de la reserva'
            : isOutOfStock
              ? 'Sin cupos'
              : 'Reservar'}
      </Button>
      {error && <Alert variant="danger">{error.message}</Alert>}
    </>
  )
}
