// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@arcadia.ai' },
    update: {},
    create: {
      email: 'demo@arcadia.ai',
      name: 'Demo User',
    },
  })

  console.log(`✅ Created user: ${user.email}`)

  // Create a sample completed design
  const design = await prisma.design.create({
    data: {
      userId: user.id,
      title: 'The Solaris Residence',
      status: 'COMPLETE',
      visionText: 'A sun-drenched Mediterranean villa with terracotta tiles and arched doorways',
      architecturalStyle: ['Mediterranean', 'Modern Minimalist'],
      ambianceTags: ['Warm & Earthy', 'Light & Coastal'],
      sustainabilityFeatures: ['Solar Panels', 'Passive Cooling'],
      budgetTier: 'Premium ($350–600/sqft)',
      squareFootage: 3200,
      bedrooms: 3,
      bathrooms: 2.5,
      stories: 2,
      rooms: ['Master Suite', 'Living Room', 'Kitchen', 'Pool Deck'],
      lotType: 'Large Lot (0.5 – 2 acres)',
      climate: 'Mediterranean',
      aiConceptName: 'The Solaris Residence',
      aiDescription: 'A masterwork of Mediterranean Modern architecture that breathes with its landscape.',
      aiMaterials: [
        { name: 'Terracotta Floor', hex: '#c8a070' },
        { name: 'Limewash Plaster', hex: '#e8e0d0' },
        { name: 'Calacatta Marble', hex: '#f5f0e8' },
        { name: 'Dark Walnut Beam', hex: '#3a3028' },
      ],
    },
  })

  console.log(`✅ Created sample design: ${design.title}`)
  console.log('✨ Seed complete!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
