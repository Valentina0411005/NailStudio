import { useMemo, useReducer } from 'react'
import { CartContext } from './cartContext.js'

function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const existing = items.find((item) => item.id === action.item.id)
      if (existing) {
        return items.map((item) =>
          item.id === action.item.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...items, { ...action.item, quantity: 1 }]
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
