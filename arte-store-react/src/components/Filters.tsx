import { useFilters } from '@/context/FiltersContext'

export default function Filters() {
  const { filters, setFilters, clear } = useFilters()
  return (
    <aside className="filters">
      <h3>Filtros</h3>
      <div className="group">
        <label className="row">
          <span className="field-label">Categoría</span>
          <select value={filters.category} onChange={e=>setFilters({ category: e.target.value as any, subcategory: '' })} className="field-input">
            <option value="">Todas</option>
            <option value="carboncillo">Cuadros en carboncillo</option>
            <option value="oleo">Cuadros en óleo pastel</option>
            <option value="hogar">Hogar</option>
          </select>
        </label>
        <label className="row">
          <span className="field-label">Subcategoría</span>
          <select value={filters.subcategory} onChange={e=>setFilters({ subcategory: e.target.value as any })} className="field-input">
            <option value="">Todas</option>
            {['religiosos','animales','paisajes','abstractos','futbol','retratos_mascotas','retratos_personas']
              .map(s => {
                const label = s.split('_').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')
                return <option key={s} value={s}>{label}</option>
              })}
          </select>
        </label>
        <label className="row">
          <span className="field-label">Rango de precio (miles COP)</span>
          <div className="two">
            <input placeholder="Mín" type="number" className="field-input" value={filters.priceMin ?? ''} onChange={e=>setFilters({ priceMin: e.target.value ? Number(e.target.value) : undefined })} />
            <input placeholder="Máx" type="number" className="field-input" value={filters.priceMax ?? ''} onChange={e=>setFilters({ priceMax: e.target.value ? Number(e.target.value) : undefined })} />
          </div>
        </label>
        <button className="btn btn-secondary" onClick={clear}>Limpiar filtros</button>
      </div>
    </aside>
  )
}
