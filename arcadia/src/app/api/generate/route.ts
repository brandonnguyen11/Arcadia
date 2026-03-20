// src/app/api/generate/route.ts
// Main AI pipeline: Claude vision → concept → floor plan → DALL·E renders
// Uses Server-Sent Events to stream real-time progress to the client.

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { analyzeInspirationImages, generateConcept, generateMaterials, generateSpecifications, generateRenderPrompts } from '@/lib/ai/claude'
import { generateMultipleRenders } from '@/lib/ai/dalle'
import { generateFloorPlanSvg } from '@/lib/ai/floorplan'
import type { DesignInput } from '@/types'
import { z } from 'zod'

const GenerateSchema = z.object({
  designId: z.string(),
  input: z.object({
    visionText: z.string().default(''),
    architecturalStyle: z.array(z.string()).default([]),
    ambianceTags: z.array(z.string()).default([]),
    sustainabilityFeatures: z.array(z.string()).default([]),
    budgetTier: z.string().default('Premium ($350–600/sqft)'),
    squareFootage: z.number().default(3000),
    bedrooms: z.number().default(3),
    bathrooms: z.number().default(2),
    stories: z.number().default(2),
    rooms: z.array(z.string()).default([]),
    lotType: z.string().default('Large Lot (0.5 – 2 acres)'),
    climate: z.string().default('Temperate / Four Seasons'),
    orientation: z.string().default('Southern Exposure'),
    inspirationImages: z.array(z.object({
      dataUrl: z.string(),
      mimeType: z.string(),
    })).default([]),
  }),
})

const STAGES = [
  { id: 'analyze', label: 'ANALYZING INSPIRATION IMAGES' },
  { id: 'concept', label: 'GENERATING ARCHITECTURAL CONCEPT' },
  { id: 'floorplan', label: 'DRAFTING FLOOR PLAN LAYOUT' },
  { id: 'materials', label: 'SELECTING MATERIAL PALETTE' },
  { id: 'prompts', label: 'COMPOSING RENDER PROMPTS' },
  { id: 'renders', label: 'GENERATING PHOTOREALISTIC RENDERS' },
  { id: 'finalize', label: 'FINALIZING YOUR DESIGN' },
]

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        )
      }

      try {
        const body = await req.json()
        const { designId, input } = GenerateSchema.parse(body)

        // Validate design exists
        const design = await prisma.design.findUnique({
          where: { id: designId },
          include: { inspirationImages: true },
        })
        if (!design) {
          send('error', { message: 'Design not found' })
          controller.close()
          return
        }

        // Initialize stages
        send('stages_init', { stages: STAGES.map(s => ({ ...s, status: 'pending' })) })

        // ─────────────────────────────────
        // STAGE 1: Analyze images with Claude Vision
        // ─────────────────────────────────
        send('stage_update', { stageId: 'analyze', status: 'active' })
        await prisma.design.update({ where: { id: designId }, data: { status: 'ANALYZING' } })

        const imagesToAnalyze = [
          ...design.inspirationImages.map(img => ({ dataUrl: img.url, mimeType: img.mimeType })),
          ...input.inspirationImages,
        ].slice(0, 5)

        const imageAnalysis = await analyzeInspirationImages(imagesToAnalyze)
        send('stage_update', { stageId: 'analyze', status: 'done', data: imageAnalysis })

        // ─────────────────────────────────
        // STAGE 2: Generate concept + description
        // ─────────────────────────────────
        send('stage_update', { stageId: 'concept', status: 'active' })
        await prisma.design.update({ where: { id: designId }, data: { status: 'PLANNING' } })

        const typedInput = input as DesignInput
        const concept = await generateConcept(typedInput, imageAnalysis)

        await prisma.design.update({
          where: { id: designId },
          data: {
            title: concept.name,
            aiConceptName: concept.name,
            aiDescription: concept.description,
          },
        })

        send('stage_update', { stageId: 'concept', status: 'done', data: concept })

        // ─────────────────────────────────
        // STAGE 3: Generate floor plan SVG
        // ─────────────────────────────────
        send('stage_update', { stageId: 'floorplan', status: 'active' })

        const floorPlanSvg = generateFloorPlanSvg(typedInput)
        await prisma.design.update({
          where: { id: designId },
          data: { aiFloorPlanSvg: floorPlanSvg },
        })

        send('stage_update', { stageId: 'floorplan', status: 'done', data: { svgLength: floorPlanSvg.length } })

        // ─────────────────────────────────
        // STAGE 4: Generate materials + specs
        // ─────────────────────────────────
        send('stage_update', { stageId: 'materials', status: 'active' })

        const [materials, specifications] = await Promise.all([
          generateMaterials(typedInput, imageAnalysis),
          generateSpecifications(typedInput),
        ])

        await prisma.design.update({
          where: { id: designId },
          data: {
            aiMaterials: materials,
            aiSpecifications: specifications,
          },
        })

        send('stage_update', { stageId: 'materials', status: 'done', data: { materials, specifications } })

        // ─────────────────────────────────
        // STAGE 5: Generate render prompts
        // ─────────────────────────────────
        send('stage_update', { stageId: 'prompts', status: 'active' })

        const renderPrompts = await generateRenderPrompts(typedInput, concept.name, imageAnalysis)
        send('stage_update', { stageId: 'prompts', status: 'done', data: { count: renderPrompts.length } })

        // ─────────────────────────────────
        // STAGE 6: Generate DALL·E renders
        // ─────────────────────────────────
        send('stage_update', { stageId: 'renders', status: 'active' })
        await prisma.design.update({ where: { id: designId }, data: { status: 'RENDERING' } })

        const renders = await generateMultipleRenders(
          renderPrompts,
          async (viewType, result) => {
            // Stream each render as it completes
            const saved = await prisma.designRender.create({
              data: {
                designId,
                viewType: viewType as never,
                label: renderPrompts.find(p => p.viewType === viewType)?.label || viewType,
                imageUrl: result.url,
                prompt: renderPrompts.find(p => p.viewType === viewType)?.prompt,
                order: renderPrompts.findIndex(p => p.viewType === viewType),
              },
            })
            send('render_ready', { render: { ...saved, imageUrl: result.url } })
          }
        )

        send('stage_update', { stageId: 'renders', status: 'done', data: { count: renders.length } })

        // ─────────────────────────────────
        // STAGE 7: Finalize
        // ─────────────────────────────────
        send('stage_update', { stageId: 'finalize', status: 'active' })

        const finalDesign = await prisma.design.update({
          where: { id: designId },
          data: { status: 'COMPLETE' },
          include: {
            renders: { orderBy: { order: 'asc' } },
          },
        })

        send('stage_update', { stageId: 'finalize', status: 'done' })
        send('complete', {
          design: {
            id: finalDesign.id,
            title: finalDesign.aiConceptName,
            description: finalDesign.aiDescription,
            floorPlanSvg: finalDesign.aiFloorPlanSvg,
            materials: finalDesign.aiMaterials,
            specifications: finalDesign.aiSpecifications,
            renders: finalDesign.renders,
          },
        })
      } catch (error) {
        console.error('Generation pipeline error:', error)
        send('error', {
          message: error instanceof Error ? error.message : 'Generation failed',
        })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
