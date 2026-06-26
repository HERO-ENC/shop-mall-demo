import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCart } from '../api/cart'
import { CartContext } from './CartContext'
import { useAuth } from './AuthContext'

const getItemCount = (cart) =>
  cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [itemCount, setItemCount] = useState(0)

  const syncCart = useCallback((cart) => {
    setItemCount(getItemCount(cart))
  }, [])

  const refreshCart = useCallback(async () => {
    if (!user) {
      setItemCount(0)
      return
    }

    try {
      const cart = await getCart()
      setItemCount(getItemCount(cart))
    } catch {
      setItemCount(0)
    }
  }, [user])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const value = useMemo(
    () => ({ itemCount, refreshCart, syncCart }),
    [itemCount, refreshCart, syncCart]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
