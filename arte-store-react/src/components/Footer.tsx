export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <h4 className="font-bold">Disiento</h4>
          <p className="text-muted" style={{margin: '6px 0 0'}}>Arte, ropa y accesorios hechos con amor.</p>
        </div>
        <nav className="footer__links">
          <a href="#" className="footer__link">Política de privacidad</a>
          <a href="#" className="footer__link">Términos y condiciones</a>
          <a href="/account" className="footer__link">Mi cuenta</a>
          <a href="#" className="footer__link">Contacto</a>
        </nav>
      </div>
    </footer>
  )
}
