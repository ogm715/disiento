export const fmtCOP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// Por defecto, usa mismo origen ("/") para evitar modo mock en builds
export const API_BASE = (import.meta.env.VITE_API_BASE ?? '/') || '/'
export const IS_MOCK = !API_BASE || API_BASE === 'mock'
export const OWNER_PHONE = (import.meta.env.VITE_OWNER_PHONE || '573161342246').replace(/\D/g, '')
