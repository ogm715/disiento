/* eslint-disable no-console */
const { readFileSync } = require('fs')
const { join } = require('path')
const { PrismaClient } = require('@prisma/client')

async function main() {
  const prisma = new PrismaClient()
  const dataPath = join(__dirname, 'seed-data.json')
  const raw = readFileSync(dataPath, 'utf8')
  const items = JSON.parse(raw)

  console.log(`Seeding ${items.length} productos...`)
  for (const p of items) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        title: p.title,
        desc: p.desc,
        category: p.category,
        subcategory: p.subcategory,
        priceCents: p.priceCents,
        size: p.size,
        image: p.image,
        stock: p.stock,
      },
      create: {
        id: p.id,
        title: p.title,
        desc: p.desc,
        category: p.category,
        subcategory: p.subcategory,
        priceCents: p.priceCents,
        size: p.size,
        image: p.image,
        stock: p.stock,
      },
    })
  }

  console.log('Seed completado.')
  await prisma.$disconnect()
}

main().catch((e) => { console.error(e); process.exitCode = 1 })
