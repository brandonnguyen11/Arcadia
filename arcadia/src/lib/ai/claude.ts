// src/lib/ai/claude.ts
import Anthropic from '@anthropic-ai/sdk'
import type { DesignInput, ImageAnalysis, Material, DesignSpecifications } from '@/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// ─────────────────────────────────────────────
// 1. VISION: Analyze uploaded inspiration images
// ─────────────────────────────────────────────
export async function analyzeInspirationImages(
  images: { dataUrl: string; mimeType: string }[]
): Promise<ImageAnalysis> {
  if (images.length === 0) {
    return {
      dominantStyles: [],
      colorPalette: [],
      spatialCharacteristics: [],
      materialCues: [],
      moodKeywords: [],
      architecturalElements: [],
    }
  }

  const imageContent = images.slice(0, 5).map((img) => ({
    type: 'image' as const,
    source: {
      type: 'base64' as const,
      media_type: img.mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
      data: img.dataUrl.split(',')[1], // strip the data URL prefix
    },
  }))

  const response = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          ...imageContent,
          {
            type: 'text',
            text: `Analyze these inspiration images for a dream home design project. 
            Extract the following and respond ONLY with valid JSON (no markdown):
            {
              "dominantStyles": ["architectural style names"],
              "colorPalette": ["color descriptions like 'warm ochre', 'cool slate'"],
              "spatialCharacteristics": ["open plan", "intimate rooms", "high ceilings", etc.],
              "materialCues": ["material names visible or implied"],
              "moodKeywords": ["adjectives describing the feeling"],
              "architecturalElements": ["specific elements like arched doorways, exposed beams"]
            }`,
          },
        ],
      },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
  try {
    return JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
  } catch {
    return {
      dominantStyles: [],
      colorPalette: [],
      spatialCharacteristics: [],
      materialCues: [],
      moodKeywords: [],
      architecturalElements: [],
    }
  }
}

// ─────────────────────────────────────────────
// 2. Generate concept name + architectural description
// ─────────────────────────────────────────────
export async function generateConcept(
  input: DesignInput,
  imageAnalysis: ImageAnalysis
): Promise<{ name: string; description: string }> {
  const prompt = buildConceptPrompt(input, imageAnalysis)

  const response = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 1500,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
  try {
    const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
    return { name: parsed.name, description: parsed.description }
  } catch {
    return {
      name: 'The Arcadia Residence',
      description: text,
    }
  }
}

// ─────────────────────────────────────────────
// 3. Generate material palette
// ─────────────────────────────────────────────
export async function generateMaterials(
  input: DesignInput,
  imageAnalysis: ImageAnalysis
): Promise<Material[]> {
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 800,
    messages: [
      {
        role: 'user',
        content: `You are an expert interior architect. Based on:
- Architectural style: ${input.architecturalStyle.join(', ')}
- Ambiance: ${input.ambianceTags.join(', ')}
- Climate: ${input.climate}
- Image analysis materials: ${imageAnalysis.materialCues.join(', ')}
- Image color palette: ${imageAnalysis.colorPalette.join(', ')}

Generate exactly 8 materials for this home. Respond ONLY with valid JSON array:
[
  { "name": "Material Name", "hex": "#hexcolor", "description": "Brief use description" }
]
Ensure colors are realistic and cohesive. No markdown, pure JSON only.`,
      },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : '[]'
  try {
    return JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
  } catch {
    return getDefaultMaterials(input.architecturalStyle[0] || 'Modern')
  }
}

// ─────────────────────────────────────────────
// 4. Generate specifications
// ─────────────────────────────────────────────
export async function generateSpecifications(
  input: DesignInput
): Promise<DesignSpecifications> {
  const sqft = input.squareFootage
  const budgetMultiplier = getBudgetMultiplier(input.budgetTier)
  const estimatedCost = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(sqft * budgetMultiplier)

  return {
    totalArea: sqft,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    stories: input.stories,
    estimatedCost,
    energyClass: input.sustainabilityFeatures.length > 3 ? 'A+' : input.sustainabilityFeatures.length > 1 ? 'A' : 'B',
    ceilingHeight: input.stories > 1 ? "12' main / 9' upper" : "14'",
    garageSpaces: input.rooms.includes('Garage') ? 2 : 0,
    poolArea: input.rooms.includes('Pool Deck') ? 800 : undefined,
    lotSize: input.lotType,
    style: input.architecturalStyle[0] || 'Contemporary',
    climate: input.climate,
  }
}

// ─────────────────────────────────────────────
// 5. Generate DALL·E render prompts per view
// ─────────────────────────────────────────────
export async function generateRenderPrompts(
  input: DesignInput,
  conceptName: string,
  imageAnalysis: ImageAnalysis
): Promise<Array<{ viewType: string; label: string; prompt: string; order: number }>> {
  const styleDesc = [
    ...input.architecturalStyle,
    ...imageAnalysis.dominantStyles,
    ...input.ambianceTags,
  ].slice(0, 5).join(', ')

  const materialDesc = imageAnalysis.materialCues.slice(0, 4).join(', ')
  const colorDesc = imageAnalysis.colorPalette.slice(0, 3).join(', ')
  const climate = input.climate
  const budget = input.budgetTier.split('(')[0].trim()

  const baseQuality = 'architectural photography, photorealistic, 8k, professional lighting, no people'
  const styleModifier = `${styleDesc} architecture, ${colorDesc} color palette, ${materialDesc} materials`

  return [
    {
      viewType: 'EXTERIOR_HERO',
      label: 'Main Facade · Golden Hour',
      order: 0,
      prompt: `${budget} ${styleModifier} home exterior, front facade hero shot, golden hour sunset lighting, ${climate} landscape, professional architectural photography, wide angle, dramatic sky, ${baseQuality}`,
    },
    {
      viewType: 'INTERIOR_LIVING',
      label: 'Living Room Pavilion',
      order: 1,
      prompt: `${styleModifier} luxury living room interior, ${input.ambianceTags.join(', ')} ambiance, natural light streaming through large windows, ${input.squareFootage > 3000 ? 'grand' : 'intimate'} scale, architectural digest style, ${baseQuality}`,
    },
    {
      viewType: 'COURTYARD',
      label: 'Courtyard & Pool',
      order: 2,
      prompt: `${styleModifier} luxury courtyard swimming pool, outdoor living, ${climate} garden, midday light, stone paving, lush landscaping, resort-style, ${baseQuality}`,
    },
    {
      viewType: 'INTERIOR_KITCHEN',
      label: 'Kitchen & Dining',
      order: 3,
      prompt: `${styleModifier} luxury kitchen and dining space, ${input.ambianceTags.join(', ')}, professional appliances, bespoke cabinetry, marble countertops, pendant lighting, architectural photography, ${baseQuality}`,
    },
    {
      viewType: 'INTERIOR_MASTER',
      label: 'Master Suite',
      order: 4,
      prompt: `${styleModifier} luxury master bedroom suite, ${input.ambianceTags.join(', ')}, private terrace view, bespoke furnishings, soft morning light, hotel-quality, architectural photography, ${baseQuality}`,
    },
  ]
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function buildConceptPrompt(input: DesignInput, imageAnalysis: ImageAnalysis): string {
  return `You are a celebrated architectural writer for publications like Architectural Digest and Wallpaper.

A client wants their dream home with these details:
- Vision: "${input.visionText}"
- Architectural styles: ${input.architecturalStyle.join(', ')}
- Ambiance: ${input.ambianceTags.join(', ')}
- Size: ${input.squareFootage} sq ft, ${input.bedrooms} bed, ${input.bathrooms} bath, ${input.stories} stories
- Key rooms: ${input.rooms.join(', ')}
- Setting: ${input.lotType}, ${input.climate} climate
- Sustainability: ${input.sustainabilityFeatures.join(', ') || 'standard'}
- Budget: ${input.budgetTier}

Image analysis revealed:
- Styles: ${imageAnalysis.dominantStyles.join(', ')}
- Colors: ${imageAnalysis.colorPalette.join(', ')}
- Materials: ${imageAnalysis.materialCues.join(', ')}
- Mood: ${imageAnalysis.moodKeywords.join(', ')}
- Elements: ${imageAnalysis.architecturalElements.join(', ')}

Create a poetic, evocative architectural concept. Respond ONLY with valid JSON:
{
  "name": "A beautiful 2-4 word name for this home (e.g. 'The Solaris Residence', 'Casa Lumina')",
  "description": "3 rich paragraphs (400-500 words total) describing this home in the voice of an award-winning architectural writer. Be specific about materials, light, spatial sequences, and the emotional experience of living here."
}`
}

function getBudgetMultiplier(budgetTier: string): number {
  if (budgetTier.includes('Ultra')) return 1200
  if (budgetTier.includes('Luxury')) return 800
  if (budgetTier.includes('Premium')) return 475
  return 275
}

function getDefaultMaterials(style: string): Material[] {
  const defaults: Record<string, Material[]> = {
    Mediterranean: [
      { name: 'Terracotta Floor', hex: '#c8a070', description: 'Reclaimed terracotta pavers' },
      { name: 'Limewash Plaster', hex: '#e8e0d0', description: 'Interior & exterior walls' },
      { name: 'Calacatta Marble', hex: '#f5f0e8', description: 'Kitchen countertops' },
      { name: 'Dark Walnut', hex: '#3a3028', description: 'Exposed ceiling beams' },
      { name: 'Wrought Iron', hex: '#8a9090', description: 'Gates and railings' },
      { name: 'Mosaic Pool Tile', hex: '#5888b8', description: 'Pool interior' },
      { name: 'Aged Brass', hex: '#c8b88a', description: 'Fixtures and hardware' },
      { name: 'Climbing Jasmine', hex: '#a8c870', description: 'Exterior greenery' },
    ],
  }
  return defaults[style] || defaults['Mediterranean']
}
