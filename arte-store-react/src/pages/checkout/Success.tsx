import { useEffect, useRef, useState } from 'react'
import { useCart } from '@/context/CartContext'
import { API_BASE, OWNER_PHONE, fmtCOP } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'

export default function Success() {
  const { clear } = useCart()
  const { user } = useAuth()
  const summaryRef = useRef<HTMLDivElement | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('pending')
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<any[]>([])
  const [totalPesos, setTotalPesos] = useState<number>(0)

  useEffect(() => {
    // clear cart just in case
    clear()
    // find orderId from query or localStorage
    const qp = new URLSearchParams(window.location.search)
    const id = qp.get('orderId') || localStorage.getItem('lastOrderId')
    if (id) setOrderId(id)
  }, [clear])

  useEffect(() => {
    if (!orderId) return
    let mounted = true
    const fetchStatus = async () => {
      try {
        setError(null)
        if (API_BASE) {
          const r = await fetch(`${API_BASE}/api/orders/${orderId}`)
          if (!r.ok) throw new Error(await r.text())
          const j = await r.json()
          if (!mounted) return
          setStatus(String(j.status || 'pending'))
          const arr = Array.isArray(j.items) ? j.items : []
          setItems(arr)
          const tv = typeof j.totalCents === 'number' ? j.totalCents : (typeof j.total === 'number' ? j.total : 0)
          setTotalPesos(tv)
          // Si la API regresó vacío, usar snapshot local
          if ((!arr.length || tv === 0)) {
            const snap = localStorage.getItem('lastOrderSnapshot')
            if (snap) {
              const sj = JSON.parse(snap)
              setItems(Array.isArray(sj.items) ? sj.items : [])
              setTotalPesos(Number(sj.total||0))
            }
          }
        } else {
          // Fallback a snapshot local si no hay API_BASE
          const snap = localStorage.getItem('lastOrderSnapshot')
          if (snap) {
            const j = JSON.parse(snap)
            setItems(Array.isArray(j.items) ? j.items : [])
            setTotalPesos(Number(j.total||0))
          }
        }
      } catch (e: any) {
        if (mounted) {
          setError('No se pudo consultar el estado del pedido')
          // Fallback a snapshot local si hay error
          const snap = localStorage.getItem('lastOrderSnapshot')
          if (snap) {
            const j = JSON.parse(snap)
            setItems(Array.isArray(j.items) ? j.items : [])
            setTotalPesos(Number(j.total||0))
          }
        }
      }
    }
    fetchStatus()
    const iv = API_BASE ? setInterval(fetchStatus, 5000) : null
    return () => { mounted = false; if (iv) clearInterval(iv) }
  }, [orderId])
  return (
    <main className="container section">
      <h1 className="product__title">Gracias por tu compra</h1>
      {orderId && <p className="text-muted">Pedido: <strong>{orderId}</strong></p>}
      <p className="text-muted">Estado: <strong>{status}</strong></p>
      {error && <p style={{ color:'#ff7b7b' }}>{error}</p>}
      <p className="text-muted">Te contactaremos por WhatsApp o email con los detalles del envío.</p>
      <div ref={summaryRef} style={{ marginTop: 12, border:'1px solid var(--border)', borderRadius: 12, padding: '12px', background: 'var(--panel)' }}>
        <h3 className="font-bold" style={{ marginTop: 0 }}>Resumen de compra</h3>
        <div style={{ display:'grid', gap:6 }}>
          <div><strong>Cliente:</strong> {user?.name || '—'}</div>
          <div><strong>Teléfono:</strong> {user?.phone || '—'}</div>
          <div><strong>Email:</strong> {user?.email || '—'}</div>
          <div><strong>Envío:</strong> {(user?.address || '—')}{user?.city ? `, ${user.city}` : ''}{user?.department ? `, ${user.department}` : ''}</div>
          <div><strong>Pedido:</strong> {orderId || '—'}</div>
        </div>
        <div style={{ marginTop: 8 }}>
          <table className="w-full text-sm">
            <thead className="text-muted">
              <tr>
                <th className="text-left p-2">Obra</th>
                <th className="text-left p-2">ID</th>
                <th className="text-right p-2">Cant.</th>
                <th className="text-right p-2">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const qty = Number(it.qty||0)
                const cents = Number(it.priceCents ?? it.price ?? 0)
                const line = cents * qty
                return (
                  <tr key={idx} style={{ borderTop:'1px solid var(--border)' }}>
                    <td className="p-2">{it.title || it.id}</td>
                    <td className="p-2" style={{ fontFamily:'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace' }}>{it.productId || it.id}</td>
                    <td className="p-2" style={{ textAlign: 'right' }}>{qty}</td>
                    <td className="p-2" style={{ textAlign: 'right' }}>{fmtCOP.format(line)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr style={{ borderTop:'2px solid var(--border)' }}>
                <td className="p-2" colSpan={2}><strong>Total artículos</strong></td>
                <td className="p-2" style={{ textAlign: 'right' }}><strong>{items.reduce((a,b)=> a + Number(b.qty||0), 0)}</strong></td>
                <td className="p-2" style={{ textAlign: 'right' }}><strong>{fmtCOP.format(totalPesos)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div style={{ display:'flex', gap:8, marginTop: 12, flexWrap:'wrap' }}>
        <button className="btn btn-secondary" onClick={async () => {
          try {
            const el = summaryRef.current; if (!el) return alert('No hay resumen para capturar')
            if (!(window as any).html2canvas) {
              await new Promise<void>((resolve, reject) => {
                const s = document.createElement('script')
                s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'
                s.async = true
                s.onload = () => resolve()
                s.onerror = () => reject(new Error('No se pudo cargar html2canvas'))
                document.body.appendChild(s)
              })
            }
            const h2c = (window as any).html2canvas
            const canvas = await h2c(el, { scale: 2, backgroundColor: getComputedStyle(document.body).backgroundColor || '#ffffff' })
            const url = canvas.toDataURL('image/png')
            const a = document.createElement('a')
            a.href = url
            a.download = `pedido-${orderId||'resumen'}.png`
            a.click()
          } catch (e:any) {
            alert(e?.message || 'No se pudo generar la captura')
          }
        }}>Descargar captura (PNG)</button>
        <a
          className="btn btn-primary"
          href={(function(){
            const name = user?.name || 'Cliente'
            const phone = (user?.phone || '').replace(/\D/g,'')
            const email = user?.email || ''
            const address = user?.address || ''
            const city = user?.city || ''
            const dept = user?.department || ''
            const itemsCount = items.reduce((a,b)=> a + Number(b.qty||0), 0)
            const lines = items.map(i=>`• ${(i.title||i.id)} x${Number(i.qty||0)}`).join('\n')
            const body = `Nuevo pedido ${orderId||''}\nCliente: ${name}${phone?` (+${phone})`:''}${email?`\nEmail: ${email}`:''}${(address||city||dept)?`\nEnvío: ${address}${city?`, ${city}`:''}${dept?`, ${dept}`:''}`:''}\nTotal: ${fmtCOP.format(totalPesos)}\nArtículos (${itemsCount}):\n${lines}`
            return `https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(body)}`
          })()}
          target="_blank"
          rel="noreferrer noopener"
        >Confirmar compra</a>
      </div>
      
          </main>
  )
}
