import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fmtCOP, API_BASE, IS_MOCK } from '@/lib/format'
import { loadMockProductsWithFallback } from '@/lib/mockStore'
import AddToCart from '@/pages/widgets/AddToCart'
import type { Product } from '@/lib/types'
import { setLastProducts } from '@/context/CartContext'

export default function Product() {
  const { id } = useParams()
  const [p, setP] = useState<Product | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!id) return
    const ac = new AbortController()
    setError(null)
    if (IS_MOCK) {
      loadMockProductsWithFallback()
        .then((all: Product[]) => { const item = all.find(p => p.id === id) || null; if (item) { setP(item); setLastProducts([item]) } else setError('Producto no encontrado') })
        .catch(() => { setError('No se pudo cargar el producto') })
    } else {
      const url = `${API_BASE}/api/products/${id}`
      fetch(url, { signal: ac.signal })
        .then(async r => { if (!r.ok) throw new Error(await r.text()); return r.json() })
        .then((data) => {
          const item: Product | null = (data && (data.item as Product)) || (data as Product) || null
          if (item) { setP(item); setLastProducts([item]) }
          else setError('Producto no encontrado')
        })
        .catch((e) => { if ((e as any).name !== 'AbortError') setError('No se pudo cargar el producto') })
    }
    return () => ac.abort()
  }, [id])
  if (error) return <main className="container section"><p style={{ color:'#ff7b7b' }}>{error}</p></main>
  if (!p) return <main className="container section"><p className="text-muted">Cargando…</p></main>
  return (
    <main className="container section">
      <div className="product">
        <div className="product__media">
          {p.image ? <img src={p.image} alt={p.title} loading="lazy" decoding="async"/> : <div style={{width:'100%',height:360,background:'#151a27',borderRadius:12}}/>}
        </div>
        <div className="product__info">
          <div className="product__cat">{p.category} · {p.subcategory}</div>
          <h1 className="product__title">{p.title}</h1>
          <p className="product__desc">{p.desc}</p>
          <div className="product__price">{fmtCOP.format(p.price * 1000)}</div>
          <div className="product__size">Medidas: {p.size}</div>
          <AddToCart id={p.id} />
        </div>
      </div>
    </main>
  )
}
