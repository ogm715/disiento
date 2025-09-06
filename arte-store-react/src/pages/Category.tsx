import { useParams } from 'react-router-dom'
import ProductCard from '@/components/ProductCard'
import { useEffect, useState } from 'react'
import type { Product } from '@/lib/types'
import { API_BASE, IS_MOCK } from '@/lib/format'
import { loadMockProductsWithFallback } from '@/lib/mockStore'
import { setLastProducts } from '@/context/CartContext'

export default function Category() {
  const { category } = useParams()
  const [list, setList] = useState<Product[]>([])
  const DESC: Record<string, string> = {
    carboncillo: 'Dibujo en carboncillo: contraste y textura para obras únicas.',
    oleo: 'Óleo pastel: color vibrante y trazos expresivos.',
    hogar: 'Piezas decorativas y utilitarias para tu espacio.',
    camisetas: 'Camisetas de la línea Ropa y Accesorios.',
    camisas: 'Camisas diseñadas para destacar.',
    buzos: 'Buzos cómodos con estilo.',
    chaquetas: 'Chaquetas para cualquier ocasión.',
    gorras: 'Gorras y headwear.',
    accesorios: 'Accesorios que completan tu outfit.'
  }
  useEffect(() => {
    if (IS_MOCK) {
      loadMockProductsWithFallback()
        .then((all: Product[]) => { const items = all.filter(p => p.category === category); setList(items); setLastProducts(items) })
    } else {
      const url = `${API_BASE}/api/products?category=${category}`
      fetch(url)
        .then(async r => { if (!r.ok) throw new Error(await r.text()); return r.json() })
        .then(async d => {
          let items = Array.isArray(d.items) ? d.items as Product[] : []
          if (!items.length) {
            const all = await loadMockProductsWithFallback(); items = all.filter(p => p.category === category)
          }
          setList(items); setLastProducts(items)
        })
        .catch(async () => {
          const all = await loadMockProductsWithFallback(); const items = all.filter(p => p.category === category); setList(items); setLastProducts(items)
        })
    }
  }, [category])
  return (
    <main className="container section">
      <h1 className="font-bold" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{category}</h1>
      {category && DESC[String(category)] && (
        <p className="section-desc">{DESC[String(category)]}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
    </main>
  )
}
