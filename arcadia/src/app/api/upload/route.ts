// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const designId = formData.get('designId') as string
    const files = formData.getAll('files') as File[]

    if (!designId) {
      return NextResponse.json({ error: 'designId is required' }, { status: 400 })
    }
    if (!files.length) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Validate files
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json({ error: `Invalid file type: ${file.type}` }, { status: 400 })
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `File too large: ${file.name}` }, { status: 400 })
      }
    }

    // Verify design exists
    const design = await prisma.design.findUnique({ where: { id: designId } })
    if (!design) {
      return NextResponse.json({ error: 'Design not found' }, { status: 404 })
    }

    // Process images
    // In production: upload to S3 and store the S3 key
    // For this implementation: store as base64 data URL (suitable for small images)
    const uploadedImages = await Promise.all(
      files.slice(0, 10).map(async (file, index) => {
        const buffer = await file.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        const dataUrl = `data:${file.type};base64,${base64}`

        const existing = await prisma.inspirationImage.count({ where: { designId } })

        const image = await prisma.inspirationImage.create({
          data: {
            designId,
            url: dataUrl,
            mimeType: file.type,
            size: file.size,
            order: existing + index,
          },
        })

        return {
          id: image.id,
          mimeType: image.mimeType,
          size: image.size,
          order: image.order,
        }
      })
    )

    return NextResponse.json({ uploadedImages }, { status: 201 })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
