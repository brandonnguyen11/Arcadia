// src/app/api/designs/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const CreateDesignSchema = z.object({
  visionText: z.string().optional(),
  architecturalStyle: z.array(z.string()).default([]),
  ambianceTags: z.array(z.string()).default([]),
  sustainabilityFeatures: z.array(z.string()).default([]),
  budgetTier: z.string().optional(),
  squareFootage: z.number().min(400).max(20000).optional(),
  bedrooms: z.number().min(1).max(12).optional(),
  bathrooms: z.number().min(1).max(12).optional(),
  stories: z.number().min(1).max(5).optional(),
  rooms: z.array(z.string()).default([]),
  lotType: z.string().optional(),
  climate: z.string().optional(),
  orientation: z.string().optional(),
})

// POST /api/designs — create initial design record
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validated = CreateDesignSchema.parse(body)

    const design = await prisma.design.create({
      data: {
        status: 'PENDING',
        ...validated,
        title: 'Untitled Design',
      },
    })

    return NextResponse.json({ id: design.id, status: design.status }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 })
    }
    console.error('Design creation error:', error)
    return NextResponse.json({ error: 'Failed to create design' }, { status: 500 })
  }
}

// GET /api/designs — list recent designs
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '12')
    const status = searchParams.get('status') as string | null

    const designs = await prisma.design.findMany({
      where: status ? { status: status as never } : undefined,
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 50),
      include: {
        renders: { orderBy: { order: 'asc' }, take: 1 },
        _count: { select: { renders: true } },
      },
    })

    return NextResponse.json({ designs })
  } catch (error) {
    console.error('Designs list error:', error)
    return NextResponse.json({ error: 'Failed to fetch designs' }, { status: 500 })
  }
}
