export function getAdminAuthHeader(): string | null {
  try {
    const saved = localStorage.getItem('adminAuth')
    return saved || null
  } catch { return null }
}

export async function ensureAdminAuth(): Promise<string> {
  let token = getAdminAuthHeader()
  if (!token) token = await promptAdminCredentials()
  return token
}

export async function promptAdminCredentials(): Promise<string> {
  const u = window.prompt('Usuario administrador:') || ''
  const p = window.prompt('Contraseña administrador:') || ''
  const token = 'Basic ' + btoa(`${u}:${p}`)
  try { localStorage.setItem('adminAuth', token) } catch {}
  return token
}

export function clearAdminAuth() {
  try { localStorage.removeItem('adminAuth') } catch {}
}

