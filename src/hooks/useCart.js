import { useContext } from 'react'
import { CartContext } from '../contexts/cartContext.js'

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart debe utilizarse dentro de CartProvider.')
  }
  return context
}
