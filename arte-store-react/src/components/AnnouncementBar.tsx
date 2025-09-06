export default function AnnouncementBar() {
  // Edita este texto libremente o cámbialo por props/env si prefieres
  const msg = 'Envíos nacionales · Pagos seguros · Lanzamiento Ropa & Accesorios'
  return (
    <div className="announcement" role="region" aria-label="Promociones">
      <div className="container announcement__content">
        <span>{msg}</span>
      </div>
    </div>
  )
}

