import { createContext, useContext, useMemo, useState } from 'react'

export type Filters = {
  category: '' | 'carboncillo' | 'oleo' | 'hogar'
  subcategory: '' | 'religiosos' | 'animales' | 'paisajes' | 'abstractos' | 'futbol' | 'retratos_mascotas' | 'retratos_personas'
  q: string
  priceMin?: number
  priceMax?: number
}

type FiltersState = {
  filters: Filters
  setFilters: (f: Partial<Filters>) => void
  clear: () => void
}

const Ctx = createContext<FiltersState | null>(null)

export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [filters, set] = useState<Filters>({ category: '', subcategory: '', q: '' })
  const api = useMemo<FiltersState>(() => ({
    filters,
    setFilters: f => set(prev => ({ ...prev, ...f })),
    clear: () => set({ category: '', subcategory: '', q: '' })
  }), [filters])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useFilters() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useFilters must be used within FiltersProvider')
  return ctx
}
