import { useMemo, useReducer } from 'react'
import { CartContext } from './cartContext.js'
import { calculateCartTotals } from '../utils/cartTotals.js'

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
    case 'set-demo-discount':
      return { ...state, demoDiscountApplied: Boolean(action.applied) && state.items.length > 0 }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialCartState)
  const value = useMemo(
    () => {
      const totals = calculateCartTotals(cart.items, cart.demoDiscountApplied)
      return {
        ...cart,
        ...totals,
        addItem: (item) => dispatch({ type: 'add', item }),
        removeItem: (id) => dispatch({ type: 'remove', id }),
        clearCart: () => dispatch({ type: 'clear' }),
        setDemoDiscount: (applied) => dispatch({ type: 'set-demo-discount', applied }),
      }
    },
    [cart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
