'use client'
// src/components/design/DesignResults.tsx

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { DesignOutput } from '@/types'

interface Props {
  design: DesignOutput & {
    architecturalStyle: string[]
    ambianceTags: string[]
    climate: string
    budgetTier: string
  }
}

export default function DesignResults({ design }: Props) {
  const [activeRender, setActiveRender] = useState(0)
  const [showFullPlan, setShowFullPlan] = useState(false)

  const specs = design.specifications as Record<string, unknown>
  const materials = design.materials as Array<{ name: string; hex: string; description?: string }>

  return (
    <main className="relative min-h-screen blueprint-bg">
      {/* Sticky header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-8 py-4
        border-b border-gold/20 bg-ink/90 backdrop-blur-sm">
        <Link href="/" className="font-sans font-extrabold text-xl tracking-[0.3em] text-gold">
          ARCADIA
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/design" className="btn-outline text-[0.6rem] py-2">
            + New Design
          </Link>
          <Link href="/designs" className="btn-outline text-[0.6rem] py-2">
            Gallery
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">

        {/* Title block */}
        <div className="text-center">
          <p className="text-[0.55rem] tracking-[0.3em] text-slate uppercase mb-3">
            ARCADIA DESIGN STUDIO · {design.id.toUpperCase().slice(0, 8)}
          </p>
          <h1 className="font-display font-light text-[clamp(2.5rem,6vw,5rem)] leading-tight mb-2">
            {design.conceptName}
          </h1>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {design.architecturalStyle?.map(s => (
              <span key={s} className="text-[0.55rem] tracking-wider text-slate border border-slate/20 px-2 py-1 rounded-sm">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* ─── 01 RENDERS ─── */}
        <section>
          <SectionHeader num="01" title="Architectural Renderings" />

          {design.renders.length > 0 ? (
            <>
              {/* Hero render */}
              <div className="relative aspect-video rounded-sm overflow-hidden border border-slate/20 mb-3 cursor-zoom-in"
                onClick={() => setShowFullPlan(false)}>
                <Image
                  src={design.renders[activeRender]?.imageUrl}
                  alt={design.renders[activeRender]?.label}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-6">
                  <p className="text-[0.55rem] tracking-widest text-gold mb-1">
                    {design.renders[activeRender]?.viewType}
                  </p>
                  <p className="font-display text-xl text-chalk">
                    {design.renders[activeRender]?.label}
                  </p>
                </div>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-5 gap-2">
                {design.renders.map((render, i) => (
                  <button
                    key={render.id}
                    onClick={() => setActiveRender(i)}
                    className={`relative aspect-video rounded-sm overflow-hidden border transition-all duration-200
                      ${i === activeRender ? 'border-gold' : 'border-slate/20 hover:border-slate/50'}`}
                  >
                    <Image src={render.imageUrl} alt={render.label} fill className="object-cover" />
                    {i === activeRender && (
                      <div className="absolute inset-0 bg-gold/10" />
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="card p-12 text-center">
              <p className="font-display italic text-slate-light">No renders available</p>
            </div>
          )}
        </section>

        {/* ─── 02 AI DESCRIPTION ─── */}
        <section>
          <SectionHeader num="02" title="Arcadia's Vision" badge="AI Generated" />
          <div className="card border-l-2 border-l-gold p-6 sm:p-8">
            <div className="font-display italic text-lg text-cream leading-relaxed whitespace-pre-line">
              {design.description}
            </div>
          </div>
        </section>

        {/* ─── 03 FLOOR PLAN ─── */}
        <section>
          <SectionHeader num="03" title="Floor Plan · Ground Level" badge="AI Generated" />
          <div
            className="relative bg-blueprint/60 border border-slate/20 rounded-sm p-6 overflow-hidden cursor-pointer"
            style={{
              backgroundImage: 'linear-gradient(rgba(30,49,102,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30,49,102,0.3) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
            onClick={() => setShowFullPlan(true)}
          >
            {design.floorPlanSvg ? (
              <div
                className="max-w-3xl mx-auto"
                dangerouslySetInnerHTML={{ __html: design.floorPlanSvg }}
              />
            ) : (
              <p className="text-center text-slate font-display italic py-12">
                Floor plan not available
              </p>
            )}
            <p className="text-center text-[0.55rem] tracking-widest text-slate/40 mt-4">
              Click to expand
            </p>
          </div>
        </section>

        {/* ─── 04 SPECIFICATIONS ─── */}
        <section>
          <SectionHeader num="04" title="Technical Specifications" />
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-px bg-slate/15 rounded-sm overflow-hidden">
            {[
              { key: 'Total Area', val: specs?.totalArea ? `${Number(specs.totalArea).toLocaleString()}`, unit: 'sq ft' : '—' },
              { key: 'Bedrooms', val: String(specs?.bedrooms ?? '—'), unit: 'rooms' },
              { key: 'Bathrooms', val: String(specs?.bathrooms ?? '—'), unit: 'baths' },
              { key: 'Stories', val: String(specs?.stories ?? '—'), unit: 'floors' },
              { key: 'Est. Cost', val: String(specs?.estimatedCost ?? '—'), unit: '' },
              { key: 'Energy', val: String(specs?.energyClass ?? '—'), unit: 'class' },
            ].map(({ key, val, unit }) => (
              <div key={key} className="bg-ink/60 p-4">
                <p className="text-[0.5rem] tracking-widest text-slate uppercase mb-2">{key}</p>
                <p className="font-display text-xl text-gold-light">
                  {val}
                  {unit && <span className="text-sm text-slate ml-1">{unit}</span>}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── 05 MATERIALS ─── */}
        {materials.length > 0 && (
          <section>
            <SectionHeader num="05" title="Material Palette" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {materials.map(mat => (
                <div key={mat.name} className="card card-hover p-4 flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-full flex-shrink-0 border-2 border-slate/20"
                    style={{ background: mat.hex }}
                  />
                  <div>
                    <p className="text-[0.65rem] font-medium text-chalk">{mat.name}</p>
                    {mat.description && (
                      <p className="text-[0.55rem] text-slate mt-0.5">{mat.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 justify-center pt-4 border-t border-slate/10">
          <Link href="/design" className="btn-gold px-8">
            ✦ Create New Design
          </Link>
          <Link href="/designs" className="btn-outline">
            ← Gallery
          </Link>
          <button
            onClick={() => window.print()}
            className="btn-outline"
          >
            ⬇ Export
          </button>
        </div>
      </div>

      {/* Full-screen floor plan modal */}
      {showFullPlan && design.floorPlanSvg && (
        <div
          className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-sm flex items-center justify-center p-8"
          onClick={() => setShowFullPlan(false)}
        >
          <div className="max-w-5xl w-full" onClick={e => e.stopPropagation()}>
            <div
              className="bg-blueprint/60 border border-slate/30 rounded-sm p-8"
              style={{
                backgroundImage: 'linear-gradient(rgba(30,49,102,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30,49,102,0.3) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              dangerouslySetInnerHTML={{ __html: design.floorPlanSvg }}
            />
            <button
              onClick={() => setShowFullPlan(false)}
              className="mt-4 mx-auto block btn-outline"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

function SectionHeader({ num, title, badge }: { num: string; title: string; badge?: string }) {
  return (
    <div className="flex items-center gap-4 mb-5 pb-4 border-b border-slate/15">
      <div className="w-8 h-8 rounded-full border border-gold flex items-center justify-center
        text-[0.6rem] text-gold flex-shrink-0">
        {num}
      </div>
      <h2 className="font-sans font-semibold text-sm tracking-widest text-chalk uppercase flex-1">
        {title}
      </h2>
      {badge && (
        <span className="text-[0.5rem] tracking-wider text-gold border border-gold/30 bg-gold/5 px-2 py-1 rounded-sm">
          ✦ {badge}
        </span>
      )}
    </div>
  )
}
