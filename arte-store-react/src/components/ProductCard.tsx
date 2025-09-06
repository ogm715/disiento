import { fmtCOP } from '@/lib/format'
import type { Product } from '@/lib/types'
import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { Link } from 'react-router-dom'

const CATEGORIES: Record<string, { name: string; color: string }> = {
  carboncillo: { name: 'Cuadros en carboncillo', color: '#93b4ff' },
  oleo: { name: 'Cuadros en óleo pastel', color: '#ffd166' },
  hogar: { name: 'Hogar', color: '#a0d8b3' },
  camisetas: { name: 'Camisetas · Disiento', color: '#7bdcb5' },
  camisas: { name: 'Camisas · Disiento', color: '#7bdcb5' },
  buzos: { name: 'Buzos · Disiento', color: '#7bdcb5' },
  chaquetas: { name: 'Chaquetas · Disiento', color: '#7bdcb5' },
  gorras: { name: 'Gorras · Disiento', color: '#7bdcb5' },
  accesorios: { name: 'Accesorios · Disiento', color: '#7bdcb5' },
}

export default function ProductCard({ p }: { p: Product }) {
  const [q, setQ] = useState(1)
  const { add } = useCart()
  const cat = CATEGORIES[p.category]
  return (
    <article className="product-card">
      <div className="product-card__image">
        <span className="product-card__badge" style={{ color: cat?.color, borderColor: '#223055' }}>{cat?.name || p.category}</span>
        {p.image ? (
          <img src={p.image} alt={p.title} loading="lazy" decoding="async" />
        ) : (
          <div style={{ width:'100%', height:'100%', display:'grid', placeItems:'center' }}>Imagen</div>
        )}
      </div>
      <div className="product-card__body">
        <div className="product-card__title">{p.title}</div>
        <div className="product-card__desc">{p.desc}</div>
        <div className="product-card__meta">
          <span>{p.size}</span>
          <span className="product-card__price">{fmtCOP.format(p.price * 1000)}</span>
        </div>
        <div style={{ display:'flex', gap:8, marginTop:4 }}>
          <div className="product-card__qty">
            <button aria-label="Disminuir cantidad" onClick={()=>setQ(v=>Math.max(1,v-1))}>−</button>
            <input value={q} onChange={e=>setQ(Math.max(1, parseInt(e.target.value||'1',10)))} />
            <button aria-label="Aumentar cantidad" onClick={()=>setQ(v=>v+1)}>+</button>
          </div>
          <button className="btn btn-primary" onClick={()=>add(p.id, q)}>Añadir</button>
          <Link className="btn btn-ghost" to={`/p/${p.id}`}>Detalles</Link>
        </div>
      </div>
    </article>
  )
}
