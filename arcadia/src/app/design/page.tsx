'use client'
// src/app/design/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import StepInspire from '@/components/design/StepInspire'
import StepConfigure from '@/components/design/StepConfigure'
import GeneratingScreen from '@/components/generate/GeneratingScreen'
import type { DesignInput, UploadedImage, GenerationStage, DesignOutput } from '@/types'

const STEPS = ['INSPIRE', 'CONFIGURE', 'GENERATE']

const defaultInput: DesignInput = {
  visionText: '',
  architecturalStyle: [],
  ambianceTags: [],
  inspirationImages: [],
  squareFootage: 3200,
  bedrooms: 3,
  bathrooms: 2.5,
  stories: 2,
  rooms: ['Master Suite', 'Living Room', 'Kitchen'],
  lotType: 'Large Lot (0.5 – 2 acres)',
  climate: 'Temperate / Four Seasons',
  orientation: 'Southern Exposure (main living south-facing)',
  sustainabilityFeatures: [],
  budgetTier: 'Premium ($350–600/sqft)',
}

export default function DesignPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [input, setInput] = useState<DesignInput>(defaultInput)
  const [designId, setDesignId] = useState<string | null>(null)
  const [stages, setStages] = useState<GenerationStage[]>([])
  const [renders, setRenders] = useState<DesignOutput['renders']>([])
  const [error, setError] = useState<string | null>(null)

  const updateInput = (partial: Partial<DesignInput>) => {
    setInput(prev => ({ ...prev, ...partial }))
  }

  // Create design record + start generation pipeline
  const handleGenerate = async () => {
    setError(null)
    setStep(2)

    try {
      // 1. Create the design record
      const createRes = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visionText: input.visionText,
          architecturalStyle: input.architecturalStyle,
          ambianceTags: input.ambianceTags,
          sustainabilityFeatures: input.sustainabilityFeatures,
          budgetTier: input.budgetTier,
          squareFootage: input.squareFootage,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          stories: input.stories,
          rooms: input.rooms,
          lotType: input.lotType,
          climate: input.climate,
          orientation: input.orientation,
        }),
      })

      if (!createRes.ok) throw new Error('Failed to create design')
      const { id } = await createRes.json()
      setDesignId(id)

      // 2. Upload inspiration images if any (as form data)
      if (input.inspirationImages.length > 0) {
        const formData = new FormData()
        formData.append('designId', id)
        for (const img of input.inspirationImages) {
          // Convert data URL back to blob
          const res = await fetch(img.dataUrl)
          const blob = await res.blob()
          formData.append('files', blob, img.name)
        }
        await fetch('/api/upload', { method: 'POST', body: formData })
      }

      // 3. Start SSE generation stream
      const genRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          designId: id,
          input: {
            ...input,
            inspirationImages: input.inspirationImages.map(i => ({
              dataUrl: i.dataUrl,
              mimeType: i.mimeType,
            })),
          },
        }),
      })

      if (!genRes.ok) throw new Error('Generation failed to start')

      // 4. Read SSE stream
      const reader = genRes.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const messages = buffer.split('\n\n')
        buffer = messages.pop() || ''

        for (const message of messages) {
          if (!message.trim()) continue
          const lines = message.split('\n')
          const eventLine = lines.find(l => l.startsWith('event:'))
          const dataLine = lines.find(l => l.startsWith('data:'))
          if (!eventLine || !dataLine) continue

          const event = eventLine.replace('event:', '').trim()
          const data = JSON.parse(dataLine.replace('data:', '').trim())

          switch (event) {
            case 'stages_init':
              setStages(data.stages.map((s: { id: string; label: string }) => ({
                id: s.id,
                label: s.label,
                status: 'pending' as const,
              })))
              break

            case 'stage_update':
              setStages(prev => prev.map(s =>
                s.id === data.stageId ? { ...s, status: data.status } : s
              ))
              break

            case 'render_ready':
              setRenders(prev => [...prev, data.render])
              break

            case 'complete':
              // Navigate to results page
              setTimeout(() => router.push(`/design/${id}`), 800)
              break

            case 'error':
              setError(data.message)
              break
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <main className="relative min-h-screen blueprint-bg">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-8 py-5
        border-b border-gold/20 bg-ink/80 backdrop-blur-sm">
        <a href="/" className="font-sans font-extrabold text-xl tracking-[0.3em] text-gold">
          ARCADIA
        </a>

        {/* Step nav */}
        {step < 2 && (
          <nav className="flex">
            {STEPS.slice(0, 2).map((label, i) => (
              <button
                key={label}
                onClick={() => i < step || (i === 1 && step === 0) ? setStep(i) : undefined}
                className={`flex items-center gap-2 px-5 py-2 text-[0.6rem] tracking-[0.2em]
                  border transition-all duration-200
                  ${i === 0 ? 'rounded-l-sm border-r-0' : 'rounded-r-sm'}
                  ${step === i
                    ? 'bg-gold/8 border-gold/50 text-gold'
                    : 'border-slate/20 text-slate hover:border-slate/40'}`}
              >
                <span className={`w-5 h-5 rounded-full border text-[0.5rem] flex items-center justify-center
                  ${step === i ? 'bg-gold border-gold text-ink' : 'border-current'}`}>
                  {i + 1}
                </span>
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {step === 0 && (
          <StepInspire
            input={input}
            onChange={updateInput}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <StepConfigure
            input={input}
            onChange={updateInput}
            onBack={() => setStep(0)}
            onGenerate={handleGenerate}
          />
        )}

        {step === 2 && (
          <GeneratingScreen
            stages={stages}
            renders={renders}
            error={error}
            designId={designId}
          />
        )}
      </div>
    </main>
  )
}
