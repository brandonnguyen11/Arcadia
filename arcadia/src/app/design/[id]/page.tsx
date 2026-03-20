// src/app/design/[id]/page.tsx
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import DesignResults from '@/components/design/DesignResults'

interface Props {
  params: { id: string }
}

export default async function DesignDetailPage({ params }: Props) {
  const design = await prisma.design.findUnique({
    where: { id: params.id },
    include: {
      renders: { orderBy: { order: 'asc' } },
      inspirationImages: { orderBy: { order: 'asc' }, take: 6 },
    },
  })

  if (!design) notFound()

  // Serialize for client
  const serialized = {
    id: design.id,
    title: design.title,
    status: design.status,
    conceptName: design.aiConceptName ?? design.title,
    description: design.aiDescription ?? '',
    floorPlanSvg: design.aiFloorPlanSvg ?? '',
    materials: (design.aiMaterials as never[]) ?? [],
    specifications: (design.aiSpecifications as never) ?? {},
    renders: design.renders.map(r => ({
      id: r.id,
      viewType: r.viewType,
      label: r.label,
      imageUrl: r.imageUrl,
      prompt: r.prompt ?? undefined,
      order: r.order,
    })),
    stages: [],
    createdAt: design.createdAt.toISOString(),
    architecturalStyle: design.architecturalStyle,
    ambianceTags: design.ambianceTags,
    climate: design.climate ?? '',
    budgetTier: design.budgetTier ?? '',
  }

  return <DesignResults design={serialized} />
}
