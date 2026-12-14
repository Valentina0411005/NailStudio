import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authRepository } from '../services/authRepository.js'
import { apiConfig } from '../services/apiConfig.js'
import { useCart } from '../hooks/useCart.js'
import { Alert } from './ui/Alert.jsx'
import { Button } from './ui/Button.jsx'

export function ServiceSelectionButton({ service, promotion = null }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { items, addItem, removeItem, refreshRemoteCart, setAppliedPromotion } = useCart()
  const [isCheckingSession, setIsCheckingSession] = useState(false)
  const [error, setError] = useState(null)
  const isSelected = items.some((item) => item.id === service.id)
  const isOutOfStock = Number.isInteger(service.stock) && service.stock === 0

  function applyPromotion() {
    if (!promotion) return
    setAppliedPromotion({
      promotionId: promotion.promotionId,
      promotionName: promotion.promotionName || promotion.name,
      serviceId: service.id,
      serviceName: service.name,
      discountPercent: promotion.discountPercent,
    })
  }

  async function handleClick() {
    if (isSelected) {
      setError(null)
      setIsCheckingSession(true)
      try {
        await removeItem(service.id)
      } catch (requestError) {
        setError(requestError)
      } finally {
        setIsCheckingSession(false)
      }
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

      if (apiConfig.dataSource === 'rest') {
        const remoteItems = await refreshRemoteCart()
        if (remoteItems.some((item) => item.id === service.id)) {
          applyPromotion()
          return
        }
      }
      await addItem(service)
      applyPromotion()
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
            ? 'Quitar del carro'
            : isOutOfStock
              ? 'Sin cupos'
              : 'Agregar al carro'}
      </Button>
      {error && <Alert variant="danger">{error.message}</Alert>}
    </>
  )
}
