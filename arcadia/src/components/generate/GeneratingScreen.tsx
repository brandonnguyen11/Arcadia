'use client'
// src/components/generate/GeneratingScreen.tsx

import Image from 'next/image'
import Link from 'next/link'
import type { GenerationStage, DesignOutput } from '@/types'

interface Props {
  stages: GenerationStage[]
  renders: DesignOutput['renders']
  error: string | null
  designId: string | null
}

const STAGE_ICONS: Record<string, string> = {
  analyze: '👁',
  concept: '✍',
  floorplan: '📐',
  materials: '🎨',
  prompts: '💬',
  renders: '✨',
  finalize: '🏠',
}

export default function GeneratingScreen({ stages, renders, error, designId }: Props) {
  const totalDone = stages.filter(s => s.status === 'done').length
  const progress = stages.length > 0 ? (totalDone / stages.length) * 100 : 0

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <div className="text-4xl mb-4">⚠</div>
        <h2 className="font-display text-3xl text-accent mb-2">Generation Failed</h2>
        <p className="text-slate-light font-display italic mb-8">{error}</p>
        <div className="flex gap-4">
          <Link href="/design" className="btn-gold">Try Again</Link>
          <Link href="/" className="btn-outline">Home</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto animate-in">
      {/* Header */}
      <div className="text-center mb-12">
        {/* Animated blueprint ring */}
        <div className="w-24 h-24 mx-auto mb-6 relative">
          <svg viewBox="0 0 100 100" className="w-full h-full animate-spin-slow">
            <circle cx="50" cy="50" r="45" stroke="rgba(200,169,110,0.1)" strokeWidth="1" fill="none"/>
            <circle cx="50" cy="50" r="45" stroke="rgba(200,169,110,0.7)" strokeWidth="1" fill="none"
              strokeDasharray="70 212" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="35" stroke="rgba(100,140,220,0.4)" strokeWidth="1" fill="none"/>
            <circle cx="50" cy="50" r="35" stroke="rgba(100,140,220,0.7)" strokeWidth="1" fill="none"
              strokeDasharray="40 180" strokeDashoffset="90" strokeLinecap="round"/>
            <rect x="38" y="38" width="24" height="24" stroke="rgba(200,169,110,0.4)" strokeWidth="1" fill="none"/>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gold animate-pulse" />
          </div>
        </div>

        <h2 className="font-display font-light text-4xl mb-2">
          Architecting <em>Your Vision</em>
        </h2>
        <p className="text-[0.65rem] tracking-[0.2em] text-slate uppercase">
          {stages.length === 0 ? 'Initializing pipeline…' : `Step ${Math.min(totalDone + 1, stages.length)} of ${stages.length}`}
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-px bg-slate/20 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-gold to-gold-light transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Stages list */}
      {stages.length > 0 && (
        <div className="space-y-2 mb-10">
          {stages.map(stage => (
            <div
              key={stage.id}
              className={`flex items-center gap-4 px-4 py-3 border rounded-sm transition-all duration-500
                ${stage.status === 'active' ? 'border-slate/40 bg-blue-900/10 text-chalk' :
                  stage.status === 'done' ? 'border-gold/20 bg-gold/[0.04] text-gold' :
                  'border-slate/10 text-slate/50'}`}
            >
              <span className="text-base w-6 flex-shrink-0 text-center">
                {STAGE_ICONS[stage.id] || '○'}
              </span>
              <span className="text-[0.65rem] tracking-[0.15em] uppercase flex-1">
                {stage.label}
              </span>
              {stage.status === 'active' && (
                <span className="text-[0.55rem] tracking-widest text-slate animate-pulse">
                  PROCESSING…
                </span>
              )}
              {stage.status === 'done' && (
                <span className="text-[0.55rem] text-gold">✓</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Live renders as they arrive */}
      {renders.length > 0 && (
        <div>
          <div className="section-label mb-4">Renders Completed</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {renders.map(render => (
              <div key={render.id} className="card overflow-hidden group animate-in">
                <div className="aspect-video relative">
                  <Image
                    src={render.imageUrl}
                    alt={render.label}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                  <div className="absolute bottom-2 left-2">
                    <p className="text-[0.5rem] tracking-widest text-gold">{render.viewType}</p>
                    <p className="text-[0.6rem] text-chalk font-display">{render.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete state */}
      {progress === 100 && (
        <div className="text-center mt-8">
          <p className="font-display italic text-slate-light mb-4">
            Redirecting to your design…
          </p>
          {designId && (
            <Link href={`/design/${designId}`} className="btn-gold">
              View My Design →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
