export type CategoryId =
  | 'carboncillo'
  | 'oleo'
  | 'hogar'
  | 'camisetas'
  | 'camisas'
  | 'buzos'
  | 'chaquetas'
  | 'gorras'
  | 'accesorios'
export type Subcategory =
  | 'religiosos'
  | 'animales'
  | 'paisajes'
  | 'abstractos'
  | 'futbol'
  | 'retratos_mascotas'
  | 'retratos_personas'
  | 'general'

export type Product = {
  id: string
  title: string
  desc: string
  category: CategoryId
  subcategory: Subcategory
  price: number // miles de COP
  size: string
  image?: string
  stock: number
}

export type CartItem = { id: string; qty: number }
export type User = {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  department?: string
  city?: string
}
