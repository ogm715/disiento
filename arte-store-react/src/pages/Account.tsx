import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { DEPARTMENTS, CITIES_BY_DEPT } from '@/lib/geo-co'

export default function AccountPage() {
  const { user } = useAuth()
  return (
    <main className="container section">
      <h1 className="font-bold" style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Mi cuenta</h1>
      {user ? <ProfileForm /> : <AuthForms />}
    </main>
  )
}

function AuthForms() {
  const [tab, setTab] = useState<'login'|'register'>('login')
  return (
    <div style={{ display:'grid', gap:16 }}>
      <div style={{ display:'flex', gap:8 }}>
        <button className={`btn ${tab==='login'?'btn-primary':'btn-ghost'}`} onClick={()=>setTab('login')}>Ingresar</button>
        <button className={`btn ${tab==='register'?'btn-primary':'btn-ghost'}`} onClick={()=>setTab('register')}>Registrarse</button>
      </div>
      {tab==='login' ? <LoginForm /> : <RegisterForm onRegistered={()=>setTab('login')} />}
    </div>
  )
}

function LoginForm() {
  const { login } = useAuth()
  return (
    <form style={{ display:'grid', gap:12, maxWidth: 520 }} onSubmit={(e)=>{ e.preventDefault(); const f = new FormData(e.currentTarget); try { login(String(f.get('email')), String(f.get('password'))); alert('Bienvenido/a') } catch (err:any) { alert(err.message) } }}>
      <label className="row">
        <span className="field-label">Email</span>
        <input name="email" type="email" required className="field-input" />
      </label>
      <label className="row">
        <span className="field-label">Contraseña</span>
        <input name="password" type="password" required className="field-input" />
      </label>
      <div><button className="btn btn-primary" type="submit">Ingresar</button></div>
    </form>
  )
}

function RegisterForm({ onRegistered }: { onRegistered?: ()=>void }) {
  const { register } = useAuth()
  const [dept, setDept] = useState('')
  const [city, setCity] = useState('')
  return (
    <form style={{ display:'grid', gap:12, maxWidth: 720 }} onSubmit={(e)=>{ e.preventDefault(); const f = new FormData(e.currentTarget); try { register(String(f.get('name')), String(f.get('email')), String(f.get('password')), String(f.get('phone')||''), String(f.get('address')||''), String(f.get('department')||''), String(f.get('city')||'')); onRegistered?.(); alert('Cuenta creada') } catch (err:any) { alert(err.message) } }}>
      <label className="row">
        <span className="field-label">Nombre</span>
        <input name="name" required className="field-input" />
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
        <span className="field-label">Email</span>
        <input name="email" type="email" required className="field-input" />
      </label>
      <label className="row">
        <span className="field-label">Teléfono</span>
        <input name="phone" type="tel" required pattern="[+0-9\s()-]{7,}" placeholder="+57 316 134 2246" className="field-input" />
      </label>
      <label className="row">
        <span className="field-label">Contraseña</span>
        <input name="password" type="password" required minLength={6} className="field-input" />
      </label>
      <div><button className="btn btn-primary" type="submit">Registrarse</button></div>
    </form>
  )
}

function ProfileForm() {
  const { user, updateProfile, logout } = useAuth()
  const [dept, setDept] = useState(user?.department || '')
  const [city, setCity] = useState(user?.city || '')
  return (
    <form style={{ display:'grid', gap:12, maxWidth: 720 }} onSubmit={(e)=>{ e.preventDefault(); const f = new FormData(e.currentTarget); try { updateProfile(String(f.get('name')||''), String(f.get('phone')||''), String(f.get('address')||''), String(f.get('department')||''), String(f.get('city')||'')); alert('Perfil actualizado') } catch (e:any) { alert(e.message) } }}>
      <label className="row">
        <span className="field-label">Nombre</span>
        <input name="name" defaultValue={user?.name||''} required className="field-input" />
      </label>
      <label className="row">
        <span className="field-label">Dirección de envío</span>
        <input name="address" defaultValue={user?.address||''} required className="field-input" />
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
        <span className="field-label">Email</span>
        <input defaultValue={user?.email||''} disabled className="field-input" />
      </label>
      <label className="row">
        <span className="field-label">Teléfono</span>
        <input name="phone" type="tel" required pattern="[+0-9\s()-]{7,}" defaultValue={user?.phone||''} placeholder="+57 316 134 2246" className="field-input" />
      </label>
      <div style={{ display:'flex', gap:8 }}>
        <button className="btn btn-primary" type="submit">Guardar</button>
        <button type="button" className="btn btn-ghost" onClick={()=>{ if (confirm('¿Cerrar sesión?')) logout() }}>Cerrar sesión</button>
      </div>
    </form>
  )
}

