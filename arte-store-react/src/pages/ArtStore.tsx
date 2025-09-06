import { useMemo } from 'react'
import RotatingHeroTile from '@/components/RotatingHeroTile'

export default function ArtStore() {
  const title = useMemo(() => 'Arte', [])

  return (
    <main className="container section">
      {/* Section title + description */}
      <h1 className="font-bold" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{title}</h1>
      <p className="section-desc">Obras en técnica de carboncillo y óleo pastel. Elige una línea para ver las piezas disponibles.</p>
      {/* Technique sub-tiles: Carboncillo / Óleo pastel */}
      <div className="hero-tiles hero-tiles--sub">
        <RotatingHeroTile to="/c/carboncillo" title="Carboncillo" images={[ '/carboncillo.jpeg' ]} intervalMs={4000} />
        <RotatingHeroTile to="/c/oleo" title="Óleo pastel" images={[ '/oleo-pastel.jpg' ]} intervalMs={4000} />
      </div>
      {/* Retratos personalizados sub-tiles: Mascotas / Personas */}
      <h2 className="font-bold" style={{ marginTop: '1rem', fontSize: '1.2rem' }}>Retratos personalizados</h2>
      <p className="section-desc">Elige el tipo de retrato; puedes solicitarlo en carboncillo u óleo pastel.</p>
      <div className="hero-tiles hero-tiles--sub">
        <RotatingHeroTile to="/retratos/mascotas" title="Retratos de mascotas" images={[ '/mascotas1.jpg','/mascotas2.jpg','/mascota3.jpg' ]} intervalMs={3600} />
        <RotatingHeroTile to="/retratos/personas" title="Retratos de personas" images={[ '/persona1.jpg','/persona2.jpg','/persona3.png' ]} intervalMs={3600} />
      </div>
      {/* Las tarjetas no se muestran aquí; solo al entrar a Carboncillo u Óleo pastel */}
    </main>
  )
}
