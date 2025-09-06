import { useParams } from 'react-router-dom'
import ProductCard from '@/components/ProductCard'
import { useEffect, useState } from 'react'
import type { Product } from '@/lib/types'
import { API_BASE, IS_MOCK } from '@/lib/format'
import { loadMockProductsWithFallback } from '@/lib/mockStore'
import { setLastProducts } from '@/context/CartContext'

export default function Subcategory() {
  const { category, subcategory } = useParams()
  const [list, setList] = useState<Product[]>([])
  useEffect(() => {
    if (IS_MOCK) {
      loadMockProductsWithFallback()
        .then((all: Product[]) => { const items = all.filter(p => p.category === category && p.subcategory === subcategory); setList(items); setLastProducts(items) })
    } else {
      const url = `${API_BASE}/api/products?category=${category}&subcategory=${subcategory}`
      fetch(url)
        .then(async r => { if (!r.ok) throw new Error(await r.text()); return r.json() })
        .then(async d => {
          let items = Array.isArray(d.items) ? d.items as Product[] : []
          if (!items.length) {
            const all = await loadMockProductsWithFallback(); items = all.filter(p => p.category === category && p.subcategory === subcategory)
          }
          setList(items); setLastProducts(items)
        })
        .catch(async () => {
          const all = await loadMockProductsWithFallback(); const items = all.filter(p => p.category === category && p.subcategory === subcategory); setList(items); setLastProducts(items)
        })
    }
  }, [category, subcategory])
  return (
    <main className="container section">
      <h1 className="font-bold" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{subcategory} · {category}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
    </main>
  )
}
