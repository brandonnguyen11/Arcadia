// src/app/designs/page.tsx
import { prisma } from '@/lib/db/prisma'
import Link from 'next/link'
import Image from 'next/image'

export const revalidate = 0

export default async function DesignsPage() {
  const designs = await prisma.design.findMany({
    orderBy: { createdAt: 'desc' },
    take: 24,
    include: {
      renders: { orderBy: { order: 'asc' }, take: 1 },
      _count: { select: { renders: true } },
    },
  })

  return (
    <main className="relative min-h-screen blueprint-bg">
      <header className="sticky top-0 z-20 flex items-center justify-between px-8 py-5
        border-b border-gold/20 bg-ink/80 backdrop-blur-sm">
        <Link href="/" className="font-sans font-extrabold text-xl tracking-[0.3em] text-gold">
          ARCADIA
        </Link>
        <Link href="/design" className="btn-gold text-[0.65rem] px-6 py-2.5">
          + New Design
        </Link>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="mb-10">
          <p className="text-[0.6rem] tracking-[0.3em] text-gold uppercase mb-2">Design Gallery</p>
          <h1 className="font-display font-light text-5xl">Your <em>Designs</em></h1>
          <p className="text-slate text-sm mt-2 font-display italic">
            {designs.length} concept{designs.length !== 1 ? 's' : ''} generated
          </p>
        </div>

        {designs.length === 0 ? (
          <div className="text-center py-24 card">
            <p className="font-display italic text-2xl text-slate-light mb-6">
              No designs yet
            </p>
            <Link href="/design" className="btn-gold">
              Create Your First Design
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {designs.map(design => {
              const heroRender = design.renders[0]
              const statusColors: Record<string, string> = {
                COMPLETE: 'text-emerald-400',
                RENDERING: 'text-gold animate-pulse',
                PLANNING: 'text-blue-400 animate-pulse',
                ANALYZING: 'text-slate-light animate-pulse',
                FAILED: 'text-accent',
                PENDING: 'text-slate',
              }

              return (
                <Link
                  key={design.id}
                  href={`/design/${design.id}`}
                  className="card card-hover group overflow-hidden block"
                >
                  {/* Render thumbnail */}
                  <div className="aspect-video relative overflow-hidden bg-blueprint/60">
                    {heroRender ? (
                      <Image
                        src={heroRender.imageUrl}
                        alt={design.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center shimmer">
                        <span className="text-[0.6rem] tracking-widest text-slate">
                          {design.status === 'COMPLETE' ? 'NO RENDER' : design.status}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <span className="text-[0.5rem] tracking-widest bg-ink/60 border border-slate/20 px-2 py-1 rounded-sm text-slate">
                        {design._count.renders} RENDER{design._count.renders !== 1 ? 'S' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="font-display text-lg font-light text-chalk leading-tight">
                        {design.title}
                      </h2>
                      <span className={`text-[0.5rem] tracking-widest shrink-0 mt-1 ${statusColors[design.status] || 'text-slate'}`}>
                        {design.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {design.architecturalStyle.slice(0, 2).map(s => (
                        <span key={s} className="text-[0.5rem] tracking-wider text-slate border border-slate/20 px-1.5 py-0.5 rounded-sm">
                          {s}
                        </span>
                      ))}
                    </div>

                    <p className="text-[0.55rem] text-slate/60 mt-3">
                      {new Date(design.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
