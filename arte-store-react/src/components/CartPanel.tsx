import { useCart } from '@/context/CartContext'
import { fmtCOP, API_BASE, IS_MOCK, OWNER_PHONE } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { DEPARTMENTS, CITIES_BY_DEPT } from '@/lib/geo-co'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function CartPanel() {
  const { open, setOpen, items, setQty, remove, details, total, clear } = useCart()
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const { user } = useAuth()
  const [showReg, setShowReg] = useState(false)
  return (
    <>
      <div className={`cart__backdrop ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden />
      <div className={`cart__panel ${open ? 'is-open' : ''}`}>
        <div className="cart__header">
          <h3 className="font-bold">Carrito</h3>
          <button className="p-2" onClick={() => setOpen(false)} aria-label="Cerrar">×</button>
        </div>
        <div className="cart__body">
          {!items.length ? (
            <p className="text-muted">Tu carrito está vacío.</p>
          ) : items.map(({ id, qty }) => {
            const p = details(id)
            const unit = (p?.price || 0) * 1000
            return (
              <div key={id} className="cart__item">
                {p?.image ? (
                  <img src={p.image} alt="" className="cart__thumb" loading="lazy" decoding="async" />
                ) : (
                  <div className="cart__thumb" style={{ display: 'grid', placeItems: 'center', border: '1px dashed #2a334a', color: '#6a7694', fontSize: 11 }}>IMG</div>
                )}
                <div>
                  <div className="cart__title">{p?.title || id}</div>
                  <div className="cart__meta">{p?.size} · {fmtCOP.format(unit)}</div>
                  <div className="qty">
                    <button aria-label="Disminuir cantidad" onClick={() => setQty(id, Math.max(1, qty - 1))}>−</button>
                    <input value={qty} onChange={e => setQty(id, Math.max(1, parseInt(e.target.value || '1', 10)))} />
                    <button aria-label="Aumentar cantidad" onClick={() => setQty(id, qty + 1)}>+</button>
                    <button className="cart__remove" onClick={() => remove(id)}>Eliminar</button>
                  </div>
                </div>
                <div className="cart__line-total">{fmtCOP.format(unit * qty)}</div>
              </div>
            )
          })}
        </div>
        <div className="cart__footer">
          <div className="cart__summary"><span>Total:</span><strong>{fmtCOP.format(total)}</strong></div>
          <button className="btn btn-primary cart__checkout-btn" disabled={!items.length || loading} onClick={async () => {
            if (!user) { setShowReg(true); return }
            setLoading(true)
            try {
              if (IS_MOCK) {
                // Guardar snapshot del pedido desde el carrito
                try {
                  const snapItems = items.map(({ id, qty }) => {
                    const p = details(id); return { id, title: p?.title || id, qty, price: ((p?.price||0)*1000) }
                  })
                  const snapTotal = snapItems.reduce((a,b)=> a + Number(b.price||0)*Number(b.qty||0), 0)
                  localStorage.setItem('lastOrderSnapshot', JSON.stringify({ items: snapItems, total: snapTotal }))
                } catch {}
                await new Promise(r => setTimeout(r, 600))
                const oid = Math.random().toString(36).slice(2)
                localStorage.setItem('lastOrderId', oid)
                clear(); setOpen(false)
                nav('/checkout/success')
                return
              }
              // Guarda snapshot local por si el backend no está disponible luego
              try {
                const snapItems = items.map(({ id, qty }) => {
                  const p = details(id); return { id, title: p?.title || id, qty, price: ((p?.price||0)*1000) }
                })
                const snapTotal = snapItems.reduce((a,b)=> a + Number(b.price||0)*Number(b.qty||0), 0)
                localStorage.setItem('lastOrderSnapshot', JSON.stringify({ items: snapItems, total: snapTotal }))
              } catch {}
              // Guardar snapshot antes de llamar al backend
              try {
                const snapItems = items.map(({ id, qty }) => {
                  const p = details(id); return { id, title: p?.title || id, qty, price: ((p?.price||0)*1000) }
                })
                const snapTotal = snapItems.reduce((a,b)=> a + Number(b.price||0)*Number(b.qty||0), 0)
                localStorage.setItem('lastOrderSnapshot', JSON.stringify({ items: snapItems, total: snapTotal }))
              } catch {}
              const res = await fetch(`${API_BASE}/api/checkout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) })
              const data = await res.json()
              if (!res.ok) {
                if (res.status === 409 && data?.items?.length) {
                  const msg = data.items.map((i: any) => `• ${i.title}: pediste ${i.requested}, stock ${i.stock}`).join('\n')
                  alert('Stock insuficiente en:\n' + msg)
                  data.items.forEach((i: any) => {
                    if ((i.stock ?? 0) <= 0) remove(i.id)
                    else setQty(i.id, i.stock)
                  })
                } else {
                  alert(data?.error || 'No se pudo iniciar el pago.')
                }
                return
              }
              if (data.checkoutUrl) {
                if (data.orderId) localStorage.setItem('lastOrderId', String(data.orderId))
                window.location.href = data.checkoutUrl
              } else {
                if (data.orderId) localStorage.setItem('lastOrderId', String(data.orderId))
                // Construir mensaje para WhatsApp al dueño
                try {
                  const apiItems: any[] = Array.isArray(data.items) ? data.items : []
                  const lines = apiItems.length ? apiItems.map(i => `• ${i.title || i.id} (${i.id}) x${Number(i.qty)||0}`) : items.map(({ id, qty }) => {
                    const p = details(id); const title = p?.title || id; return `• ${title} (${id}) x${qty}`
                  })
                  const name = user?.name || 'Cliente'
                  const phone = (user?.phone || '').replace(/\D/g,'')
                  const email = user?.email || ''
                  const address = user?.address || ''
                  const city = user?.city || ''
                  const dept = user?.department || ''
                  const orderId = String(data.orderId || '')
                  const apiCount = apiItems.reduce((a,b)=>a+(Number(b.qty)||0),0)
                  const cartCount = items.reduce((a,b)=>a+b.qty,0)
                  const itemsCount = apiCount > 0 ? apiCount : cartCount
                  const envioLine = (address||city||dept) ? `\nEnvío: ${address}${city?`, ${city}`:''}${dept?`, ${dept}`:''}` : ''
                  const emailLine = email ? `\nEmail: ${email}` : ''
                  const apiSumCents = apiItems.reduce((a,b)=> a + (Number(b.price||0) * (Number(b.qty)||0)), 0)
                  let totalPesos = 0
                  if (apiSumCents > 0) totalPesos = apiSumCents / 100
                  else if (typeof data.total === 'number' && data.total > 0) totalPesos = data.total / 100
                  else totalPesos = total
                  const msg = `Nuevo pedido ${orderId}\nCliente: ${name}${phone?` (+${phone})`:''}${emailLine}${envioLine}\nTotal: ${fmtCOP.format(totalPesos)}\nArtículos (${itemsCount}):\n${lines.join('\n')}`
                  const href = `https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(msg)}`
                  const w = window.open(href, '_blank', 'noopener,noreferrer')
                  if (!w) { window.location.href = href }
                } catch {}
                clear(); setOpen(false)
                nav('/checkout/success')
              }
            } catch (e) {
              alert('No se pudo iniciar el pago.')
            } finally {
              setLoading(false)
            }
          }}>{loading ? 'Procesando…' : 'Finalizar compra'}</button>
        </div>
      </div>
      {showReg && <RegisterToCheckout onClose={()=>setShowReg(false)} onDone={()=>{ setShowReg(false) }} />}
    </>
  )
}

function RegisterToCheckout({ onClose, onDone }: { onClose: ()=>void; onDone: ()=>void }) {
  const { register } = useAuth()
  const [dept, setDept] = useState('')
  const [city, setCity] = useState('')
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__dialog" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
        <div className="modal__header">
          <h3 className="font-bold">Regístrate para finalizar la compra</h3>
          <button className="p-2" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <form className="modal__content" onSubmit={(e)=>{ e.preventDefault(); const f = new FormData(e.currentTarget); try { register(String(f.get('name')), String(f.get('email')), String(f.get('password')), String(f.get('phone')||''), String(f.get('address')||''), String(f.get('department')||''), String(f.get('city')||'')); onDone(); alert('Cuenta creada, ahora puedes finalizar la compra'); } catch (err:any) { alert(err.message) } }}>
          <label className="row">
            <span className="field-label">Nombre</span>
            <input name="name" required className="field-input" />
          </label>
          <label className="row">
            <span className="field-label">Email</span>
            <input name="email" type="email" required className="field-input" />
          </label>
          <label className="row">
            <span className="field-label">Teléfono</span>
            <input name="phone" type="tel" required pattern="[+0-9\\s()-]{7,}" placeholder="+57 316 134 2246" className="field-input" />
          </label>
          <label className="row">
            <span className="field-label">Dirección de envío</span>
            <input name="address" required className="field-input" placeholder="Calle 123 #45-67, Apto 101" />
          </label>
          <div style={{ display:'grid', gap:12, gridTemplateColumns:'1fr 1fr' }}>
            <label className="row">
              <span className="field-label">Departamento</span>
              <select name="department" required className="field-input" value={dept} onChange={e=>{ setDept(e.target.value); setCity('') }}>
                <option value="" disabled>Selecciona…</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className="row">
              <span className="field-label">Ciudad</span>
              <select name="city" required className="field-input" value={city} onChange={e=>setCity(e.target.value)} disabled={!dept}>
                <option value="" disabled>Selecciona…</option>
                {(CITIES_BY_DEPT[dept]||[]).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <label className="row">
            <span className="field-label">Contraseña</span>
            <input name="password" type="password" required minLength={6} className="field-input" />
          </label>
          <div className="modal__actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit">Crear cuenta</button>
          </div>
        </form>
      </div>
    </div>
  )
}
