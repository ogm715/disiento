import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { OWNER_PHONE, fmtCOP } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'

const SIZES = [
  { id: '30x40', label: '30x40 cm' },
  { id: '40x50', label: '40x50 cm' },
  { id: '50x70', label: '50x70 cm' },
]

// Precios en miles de COP
const PRICES: Record<'carboncillo'|'oleo', Record<string, number>> = {
  carboncillo: { '30x40': 180, '40x50': 250, '50x70': 350 },
  oleo:        { '30x40': 320, '40x50': 420, '50x70': 560 },
}

export default function PortraitOrder() {
  const { kind } = useParams()
  const { user } = useAuth()
  const [tech, setTech] = useState<'carboncillo'|'oleo'>('carboncillo')
  const [size, setSize] = useState('40x50')

  const title = useMemo(() => kind === 'mascotas' ? 'Retratos de mascotas' : 'Retratos de personas', [kind])
  const price = PRICES[tech][size] || 0

  function onWhatsapp() {
    const base = `Hola, me gustaría encargar un retrato ${kind==='mascotas'?'de mi mascota':'de una persona'}.\n`+
      `Técnica: ${tech}. Tamaño: ${size}. Precio estimado: ${fmtCOP.format(price*1000)}.\n`
    const client = user ? `Cliente: ${user.name}${user.phone?` (${user.phone})`:''}${user.address?` · ${user.address}`:''}${user.city?` · ${user.city}`:''}` : ''
    const note = '\nAdjuntaré la foto en el chat.'
    const tips = '\n\nConsejos para la foto:\n• Buena iluminación natural (sin contraluces)\n• Primer plano, bien enfocado y sin filtros\n• Rostro/mascota centrados y sin recortes\n• Si puedes, envía 2–3 referencias'
    const msg = encodeURIComponent(base + client + note + tips)
    const href = `https://wa.me/${OWNER_PHONE}?text=${msg}`
    const w = window.open(href, '_blank', 'noopener,noreferrer')
    if (!w) window.location.href = href
  }

  return (
    <main className="container section">
      {/* Motivational message */}
      <h1 className="font-bold" style={{ marginBottom: 4, fontSize: '1.5rem' }}>{title}</h1>
      <p className="section-desc">Transforma tus recuerdos en arte. Sube tu foto, elige técnica y tamaño, y nosotros nos encargamos del resto.</p>

      {/* Opciones */}
      <div style={{ display:'grid', gap:16, gridTemplateColumns:'1fr', marginTop: 12 }}>
        <div style={{ display:'grid', gap:12, gridTemplateColumns:'1fr 1fr' }}>
          <label className="row">
            <span className="field-label">Técnica</span>
            <select className="field-input" value={tech} onChange={e=>setTech(e.target.value as any)}>
              <option value="carboncillo">Carboncillo</option>
              <option value="oleo">Óleo pastel</option>
            </select>
          </label>
          <label className="row">
            <span className="field-label">Tamaño</span>
            <select className="field-input" value={size} onChange={e=>setSize(e.target.value)}>
              {SIZES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'#efe8d6', border:'1px solid #c59d2f', borderRadius:12, padding:'.75rem 1rem' }}>
          <div>
            <div className="text-muted" style={{ fontSize:12 }}>Precio estimado</div>
            <div className="font-bold" style={{ fontSize:'1.1rem' }}>{fmtCOP.format(price*1000)}</div>
          </div>
          <button className="btn btn-primary" onClick={onWhatsapp}>Confirmar por WhatsApp</button>
        </div>

        <div className="text-muted" style={{ margin:0, fontSize:12 }}>
          <p style={{ margin: '6px 0' }}>Nota: Adjunta la foto directamente en el chat de WhatsApp cuando se abra.</p>
          <p style={{ margin: '6px 0' }}>Consejos para la foto:</p>
          <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
            <li>Buena iluminación natural (sin contraluces)</li>
            <li>Primer plano, bien enfocado y sin filtros</li>
            <li>Rostro/mascota centrados y sin recortes</li>
            <li>Si puedes, envía 2–3 referencias</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
