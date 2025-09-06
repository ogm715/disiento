import { useState } from 'react'
import { useCart } from '@/context/CartContext'

export default function AddToCart({ id }: { id: string }) {
  const { add } = useCart()
  const [q, setQ] = useState(1)
  return (
    <div style={{ display:'flex', gap:8, marginTop:8 }}>
      <div className="product-card__qty">
        <button aria-label="Disminuir cantidad" onClick={()=>setQ(v=>Math.max(1,v-1))}>−</button>
        <input value={q} onChange={e=>setQ(Math.max(1, parseInt(e.target.value||'1',10)))} />
        <button aria-label="Aumentar cantidad" onClick={()=>setQ(v=>v+1)}>+</button>
      </div>
      <button className="btn btn-primary" onClick={()=>add(id, q)}>Añadir al carrito</button>
    </div>
  )
}
