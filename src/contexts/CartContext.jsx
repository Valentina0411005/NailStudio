import { useMemo, useReducer } from 'react'
import { CartContext } from './cartContext.js'

function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      if (items.some((item) => item.id === action.item.id)) {
        return items
      }
      return [...items, { ...action.item, features: [...(action.item.features || [])] }]
    }
    case 'remove':
      return items.filter((item) => item.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [])
  const value = useMemo(
    () => ({
      items,
      addItem: (item) => dispatch({ type: 'add', item }),
      removeItem: (id) => dispatch({ type: 'remove', id }),
      clearCart: () => dispatch({ type: 'clear' }),
    }),
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
