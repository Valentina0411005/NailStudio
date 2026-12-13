import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CartContext } from './cartContext.js'
import { calculateCartTotals } from '../utils/cartTotals.js'
import { apiConfig } from '../services/apiConfig.js'
import { authRepository } from '../services/authRepository.js'
import { cartRepository } from '../services/cartRepository.js'

const initialCartState = {
  items: [],
  demoDiscountApplied: false,
  appliedPromotion: null,
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (state.items.some((item) => item.id === action.item.id)) {
        return state
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, features: [...(action.item.features || [])] }],
      }
    }
    case 'remove':
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.id),
        demoDiscountApplied: state.items.length > 1 && state.demoDiscountApplied,
        appliedPromotion: state.appliedPromotion?.serviceId === action.id ? null : state.appliedPromotion,
      }
    case 'clear':
      return initialCartState
    case 'replace':
      return { ...initialCartState, items: action.items }
    case 'set-demo-discount':
      return {
        ...state,
        demoDiscountApplied: Boolean(action.applied) && state.items.length > 0,
        appliedPromotion: null,
      }
    case 'set-promotion':
      return {
        ...state,
        demoDiscountApplied: false,
        appliedPromotion: action.promotion,
      }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialCartState)
  const [remoteError, setRemoteError] = useState(null)
  const cartRef = useRef(cart)
  useEffect(() => {
    cartRef.current = cart
  }, [cart])
  const applyAction = useCallback((action) => {
    cartRef.current = cartReducer(cartRef.current, action)
    dispatch(action)
  }, [])
  const remoteCartLoad = useRef(null)
  const loadRemoteCart = useCallback(async ({ force = false } = {}) => {
    if (apiConfig.dataSource !== 'rest') return
    if (force) remoteCartLoad.current = null
    if (!remoteCartLoad.current) {
      remoteCartLoad.current = authRepository.getSession()
        .then((user) => user ? cartRepository.getAll() : [])
        .then((items) => {
          setRemoteError(null)
          applyAction({ type: 'replace', items })
          return items
        })
        .catch((error) => {
          if (error.status === 401) {
            setRemoteError(null)
            applyAction({ type: 'replace', items: [] })
            return []
          }
          setRemoteError(error)
          remoteCartLoad.current = null
          throw error
        })
    }
    return remoteCartLoad.current
  }, [applyAction])

  useEffect(() => {
    loadRemoteCart().catch(setRemoteError)
  }, [loadRemoteCart])
  const refreshRemoteCart = useCallback(() => loadRemoteCart({ force: true }), [loadRemoteCart])

  const value = useMemo(
    () => {
      const totals = calculateCartTotals(cart.items, cart.demoDiscountApplied, cart.appliedPromotion)
      return {
        ...cart,
        remoteError,
        ...totals,
        checkoutItems: cart.items.map((item) => ({
          ...item,
          ...(cart.appliedPromotion?.serviceId === item.id
            ? { promotionId: cart.appliedPromotion.promotionId }
            : {}),
        })),
        addItem: async (item) => {
          if (apiConfig.dataSource === 'rest') {
            await loadRemoteCart()
            const currentItems = cartRef.current.items
            const nextItems = currentItems.some((current) => current.id === item.id)
              ? currentItems
              : [...currentItems, item]
            await cartRepository.replace(nextItems)
          }
          applyAction({ type: 'add', item })
        },
        removeItem: async (id) => {
          if (apiConfig.dataSource === 'rest') {
            await loadRemoteCart()
            await cartRepository.replace(cartRef.current.items.filter((item) => item.id !== id))
          }
          applyAction({ type: 'remove', id })
        },
        clearCart: async () => {
          if (apiConfig.dataSource === 'rest') await cartRepository.clear()
          applyAction({ type: 'clear' })
        },
        refreshRemoteCart,
        setDemoDiscount: (applied) => applyAction({ type: 'set-demo-discount', applied }),
        setAppliedPromotion: (promotion) => applyAction({ type: 'set-promotion', promotion }),
      }
    },
    [cart, remoteError, loadRemoteCart, refreshRemoteCart, applyAction],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
