// src/lib/ai/dalle.ts
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export interface GeneratedImage {
  url: string
  revisedPrompt?: string
}

export async function generateArchitecturalRender(
  prompt: string
): Promise<GeneratedImage> {
  try {
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: sanitizePrompt(prompt),
      n: 1,
      size: '1792x1024',  // landscape — best for architectural renders
      quality: 'hd',
      style: 'natural',   // more photorealistic than 'vivid'
    })

    const image = response.data[0]
    return {
      url: image.url!,
      revisedPrompt: image.revised_prompt,
    }
  } catch (error) {
    console.error('DALL-E generation error:', error)
    throw new Error(`Image generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Generate multiple renders in parallel (with rate limit awareness)
export async function generateMultipleRenders(
  prompts: Array<{ viewType: string; label: string; prompt: string; order: number }>,
  onProgress?: (viewType: string, result: GeneratedImage) => void
): Promise<Array<{ viewType: string; label: string; imageUrl: string; prompt: string; revisedPrompt?: string; order: number }>> {
  const results = []

  // DALL-E 3 rate limit: 5 images/min on Tier 1, 50/min on Tier 2
  // Process sequentially to avoid rate limits, or in batches of 2
  const batchSize = 2
  for (let i = 0; i < prompts.length; i += batchSize) {
    const batch = prompts.slice(i, i + batchSize)
    const batchResults = await Promise.allSettled(
      batch.map(async (p) => {
        const generated = await generateArchitecturalRender(p.prompt)
        onProgress?.(p.viewType, generated)
        return {
          viewType: p.viewType,
          label: p.label,
          imageUrl: generated.url,
          prompt: p.prompt,
          revisedPrompt: generated.revisedPrompt,
          order: p.order,
        }
      })
    )

    for (const result of batchResults) {
      if (result.status === 'fulfilled') {
        results.push(result.value)
      }
    }

    // Small delay between batches to respect rate limits
    if (i + batchSize < prompts.length) {
      await sleep(1500)
    }
  }

  return results
}

// DALL-E rejects certain words — clean the prompt
function sanitizePrompt(prompt: string): string {
  // Remove potentially flagged terms
  const blocked = ['blood', 'gore', 'nude', 'naked', 'weapon', 'gun', 'knife']
  let clean = prompt
  blocked.forEach(word => {
    clean = clean.replace(new RegExp(word, 'gi'), '')
  })
  return clean.trim()
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
