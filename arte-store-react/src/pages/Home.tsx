import { Link } from 'react-router-dom'
import RotatingHeroTile from '@/components/RotatingHeroTile'

export default function Home() {
  return (
    <main className="container section">
      {/* Welcome message (editable heading/copy) */}
      <section className="welcome">
        <p className="welcome__text">Bienvenido al lugar donde cada detalle refleja identidad, elegancia y creatividad.</p>
      </section>

      {/* Home hero tiles: Ropa y accesorios / Arte / Hogar */}
      <section className="hero-tiles">
        <RotatingHeroTile to="/ropa" title="Ropa y accesorios" images={[ '/ropa3.mp4','/ropa1.jpg','/ropa2.jpg' ]} intervalMs={4200} />
        <RotatingHeroTile to="/arte" title="Arte" images={[ '/arte1.jpg','/arte2.jpg','/arte3.jpg' ]} intervalMs={3600} />
        <RotatingHeroTile to="/c/hogar" title="Hogar" images={[ '/hogar1.jpg','/hogar2.jpg','/hogar3.jpg' ]} intervalMs={4800} />
      </section>
    </main>
  )
}
