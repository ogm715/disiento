import type { Product } from '@/lib/types'

const KEY = 'mockProducts'

export function getMockProducts(): Product[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr as Product[] : []
  } catch {
    return []
  }
}

export function saveMockProducts(items: Product[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch {}
}

export async function loadMockProductsWithFallback(): Promise<Product[]> {
  const ls = getMockProducts()
  if (ls.length) return ls
  try {
    const res = await fetch('mock/products.json')
    const arr = await res.json()
    return Array.isArray(arr) ? arr as Product[] : []
  } catch {
    return []
  }
}

export function upsertMockProduct(p: Product): Product[] {
  const arr = getMockProducts()
  const idx = arr.findIndex(x => x.id === p.id)
  if (idx >= 0) arr[idx] = p
  else arr.push(p)
  saveMockProducts(arr)
  return arr
}

export function deleteMockProduct(id: string): Product[] {
  const arr = getMockProducts().filter(x => x.id !== id)
  saveMockProducts(arr)
  return arr
}

