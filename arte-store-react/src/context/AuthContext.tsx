import { createContext, useContext, useMemo } from 'react'
import type { User } from '@/lib/types'
import { useLocalStorage } from '@/hooks/useLocalStorage'

type AuthState = {
  user: User | null
  login: (email: string, password: string) => void
  register: (name: string, email: string, password: string, phone?: string, address?: string, department?: string, city?: string) => void
  updateProfile: (name: string, phone: string, address: string, department: string, city: string) => void
  logout: () => void
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useLocalStorage<User | null>('user', null)
  const [users, setUsers] = useLocalStorage<(User & { password: string })[]>('users', [] as (User & { password: string })[])

  const api = useMemo<AuthState>(() => ({
    user,
    login: (email, password) => {
      const u = users.find(x => x.email === email && x.password === password)
      if (!u) throw new Error('Credenciales inválidas')
      setUser({ id: u.id, name: u.name, email: u.email })
    },
    register: (name, email, password, phone, address, department, city) => {
      if (users.some(u => u.email === email)) throw new Error('El email ya está registrado')
      if (!phone || !phone.trim()) throw new Error('El teléfono es requerido')
      const u = { id: Date.now().toString(36), name, email, password, phone, address, department, city }
      setUsers(prev => [...prev, u])
      setUser({ id: u.id, name: u.name, email: u.email, phone: u.phone, address: u.address, department: u.department, city: u.city })
    },
    updateProfile: (name, phone, address, department, city) => {
      if (!user) throw new Error('No autenticado')
      if (!phone || !phone.trim()) throw new Error('El teléfono es requerido')
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, name, phone, address, department, city } : u))
      setUser(prev => prev ? { ...prev, name, phone, address, department, city } : prev)
    },
    logout: () => setUser(null),
  }), [user, users, setUser, setUsers])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
