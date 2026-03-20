// src/types/index.ts

export interface DesignInput {
  // Step 1 – Inspire
  visionText: string
  architecturalStyle: string[]
  ambianceTags: string[]
  inspirationImages: UploadedImage[]

  // Step 2 – Configure
  squareFootage: number
  bedrooms: number
  bathrooms: number
  stories: number
  rooms: string[]
  lotType: string
  climate: string
  orientation: string
  sustainabilityFeatures: string[]
  budgetTier: string
}

export interface UploadedImage {
  id: string
  dataUrl: string      // base64 data URL
  mimeType: string
  size: number
  name: string
}

export interface Material {
  name: string
  hex: string
  description?: string
}

export interface DesignSpecifications {
  totalArea: number
  bedrooms: number
  bathrooms: number
  stories: number
  estimatedCost: string
  energyClass: string
  ceilingHeight: string
  garageSpaces: number
  poolArea?: number
  lotSize?: string
  style: string
  climate: string
}

export interface GenerationStage {
  id: string
  label: string
  status: 'pending' | 'active' | 'done' | 'error'
  startedAt?: string
  completedAt?: string
}

export interface DesignOutput {
  id: string
  title: string
  status: 'PENDING' | 'ANALYZING' | 'PLANNING' | 'RENDERING' | 'COMPLETE' | 'FAILED'
  conceptName: string
  description: string
  floorPlanSvg: string
  materials: Material[]
  specifications: DesignSpecifications
  renders: DesignRender[]
  stages: GenerationStage[]
  createdAt: string
}

export interface DesignRender {
  id: string
  viewType: string
  label: string
  imageUrl: string
  prompt?: string
  order: number
}

export interface ImageAnalysis {
  dominantStyles: string[]
  colorPalette: string[]
  spatialCharacteristics: string[]
  materialCues: string[]
  moodKeywords: string[]
  architecturalElements: string[]
}

export interface GenerateRequest {
  designId: string
  input: DesignInput
}

export interface SSEEvent {
  type: 'stage_update' | 'render_ready' | 'complete' | 'error'
  data: unknown
}
