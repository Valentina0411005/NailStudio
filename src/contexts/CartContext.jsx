import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CartContext } from './cartContext.js'
import { calculateCartTotals } from '../utils/cartTotals.js'
import { authRepository } from '../services/authRepository.js'
import { cartRepository } from '../services/cartRepository.js'
import { apiConfig } from '../services/apiConfig.js'

const initialCartState = {
  items: [],
  demoDiscountApplied: false,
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
      }
    case 'clear':
      return initialCartState
    case 'hydrate':
      return {
        items: action.items.map((item) => ({ ...item, features: [...(item.features || [])] })),
        demoDiscountApplied: false,
      }
    case 'set-demo-discount':
      return { ...state, demoDiscountApplied: Boolean(action.applied) && state.items.length > 0 }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialCartState)
  const [isCartReady, setIsCartReady] = useState(apiConfig.dataSource !== 'rest')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [persistenceError, setPersistenceError] = useState(null)
  const persistedItemsRef = useRef('[]')
  const persistenceQueueRef = useRef(Promise.resolve())
  const loadRequestRef = useRef(0)

  const loadAccountCart = useCallback(async () => {
    if (apiConfig.dataSource !== 'rest') return

    const requestId = ++loadRequestRef.current
    try {
      const user = await authRepository.getSession()
      if (requestId !== loadRequestRef.current) return

      if (!user) {
        setIsAuthenticated(false)
        persistedItemsRef.current = '[]'
        dispatch({ type: 'clear' })
      } else {
        const items = await cartRepository.get()
        if (requestId !== loadRequestRef.current) return

        const itemIds = JSON.stringify(items.map(({ id }) => String(id)))
        persistedItemsRef.current = itemIds
        setIsAuthenticated(true)
        dispatch({ type: 'hydrate', items })
      }
      setPersistenceError(null)
    } catch (error) {
      if (requestId === loadRequestRef.current) setPersistenceError(error)
    } finally {
      if (requestId === loadRequestRef.current) setIsCartReady(true)
    }
  }, [])

  const handleSessionChange = useCallback(() => {
    if (apiConfig.dataSource !== 'rest') return

    setIsCartReady(false)
    setIsAuthenticated(false)
    persistedItemsRef.current = '[]'
    dispatch({ type: 'clear' })
    loadAccountCart()
  }, [loadAccountCart])

  useEffect(() => {
    const initialLoad = window.setTimeout(loadAccountCart, 0)
    window.addEventListener('nailstudio:session-change', handleSessionChange)
    return () => {
      window.clearTimeout(initialLoad)
      window.removeEventListener('nailstudio:session-change', handleSessionChange)
    }
  }, [handleSessionChange, loadAccountCart])

  const itemsSnapshot = JSON.stringify(cart.items.map(({ id }) => String(id)))

  const clearCart = useCallback(async () => {
    dispatch({ type: 'clear' })
    if (apiConfig.dataSource !== 'rest' || !isAuthenticated) return true

    const clear = persistenceQueueRef.current
      .catch(() => {})
      .then(() => cartRepository.clear())
    persistenceQueueRef.current = clear.catch(() => {})
    try {
      await clear
      persistedItemsRef.current = '[]'
      setPersistenceError(null)
      return true
    } catch (error) {
      setPersistenceError(error)
      return false
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (apiConfig.dataSource !== 'rest' || !isCartReady || !isAuthenticated
      || itemsSnapshot === persistedItemsRef.current) return

    const itemIds = cart.items.map(({ id }) => String(id))
    const save = persistenceQueueRef.current
      .catch(() => {})
      .then(() => cartRepository.replace(itemIds))
    persistenceQueueRef.current = save.catch(() => {})
    save.then(() => {
      persistedItemsRef.current = itemsSnapshot
      setPersistenceError(null)
    }).catch((error) => {
      setPersistenceError(error)
    })
  }, [cart.items, isAuthenticated, isCartReady, itemsSnapshot])

  const value = useMemo(
    () => {
      const totals = calculateCartTotals(cart.items, cart.demoDiscountApplied)
      return {
        ...cart,
        ...totals,
        isCartReady,
        isAuthenticated,
        persistenceError,
        addItem: (item) => dispatch({ type: 'add', item }),
        removeItem: (id) => dispatch({ type: 'remove', id }),
        clearCart,
        setDemoDiscount: (applied) => dispatch({ type: 'set-demo-discount', applied }),
      }
    },
    [cart, clearCart, isAuthenticated, isCartReady, persistenceError],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
