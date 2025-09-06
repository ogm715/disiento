import { createContext, useContext, useMemo, useState } from 'react'
import type { CartItem, Product } from '@/lib/types'
import { useLocalStorage } from '@/hooks/useLocalStorage'

type CartState = {
  items: CartItem[]
  open: boolean
  add: (id: string, qty?: number) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
  setOpen: (v: boolean) => void
  total: number
  count: number
  details: (id: string) => Product | undefined
}

const Ctx = createContext<CartState | null>(null)

// En el SPA, guardamos un snapshot de productos en memoria tras la última consulta
let lastProducts: Product[] = []
export function setLastProducts(list: Product[]) { lastProducts = list }

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useLocalStorage<CartItem[]>('cart', [])
  const [open, setOpen] = useState(false)

  const api: CartState = useMemo(() => {
    const total = items.reduce((a, b) => {
      const p = lastProducts.find(x => x.id === b.id)
      return a + (p ? p.price * 1000 * b.qty : 0)
    }, 0)
    const count = items.reduce((a, b) => a + b.qty, 0)
    return {
      items,
      open,
      add: (id, qty = 1) => {
        setItems(prev => {
          const found = prev.find(i => i.id === id)
          if (found) return prev.map(i => i.id === id ? { ...i, qty: i.qty + qty } : i)
          return [...prev, { id, qty }]
        })
        setOpen(true)
      },
      remove: id => setItems(prev => prev.filter(i => i.id !== id)),
      setQty: (id, qty) => setItems(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, qty) } : i)),
      clear: () => setItems([]),
      setOpen,
      total,
      count,
      details: id => lastProducts.find(p => p.id === id),
    }
  }, [items, open, setItems])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useCart() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

