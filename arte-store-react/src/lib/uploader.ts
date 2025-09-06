import { API_BASE } from '@/lib/format'

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.readAsDataURL(file)
  })
}

export async function uploadImage(file: File, auth?: string): Promise<string> {
  const dataUrl = await fileToDataUrl(file)
  const filename = file.name || 'upload'
  const r = await fetch(`${API_BASE}/api/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(auth ? { 'Authorization': auth } : {}) },
    body: JSON.stringify({ dataUrl, filename }),
  })
  const j = await r.json()
  if (!r.ok || !j?.url) throw new Error(j?.error || 'No se pudo subir la imagen')
  return j.url as string
}

