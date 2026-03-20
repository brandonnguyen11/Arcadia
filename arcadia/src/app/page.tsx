// src/app/page.tsx
import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="relative min-h-screen blueprint-bg overflow-hidden">
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-gold/20">
        <div>
          <div className="font-sans font-extrabold text-2xl tracking-[0.3em] text-gold leading-none">
            ARCADIA
          </div>
          <div className="text-[0.55rem] tracking-[0.25em] text-slate mt-1">
            DREAM HOME ARCHITECTURE STUDIO
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/designs" className="btn-outline text-[0.6rem]">
            MY DESIGNS
          </Link>
          <div className="flex items-center gap-2 px-3 py-2 border border-gold/30 rounded-sm text-[0.6rem] tracking-widest text-slate">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" />
            AI ENGINE ACTIVE
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-16">
        <p className="text-[0.65rem] tracking-[0.4em] text-gold uppercase mb-6 animate-in">
          Architecture × Artificial Intelligence
        </p>

        <h1 className="font-display font-light text-[clamp(3.5rem,9vw,8rem)] leading-[0.92] tracking-tight mb-8"
          style={{ animationDelay: '0.15s' }}>
          Design Your<br />
          <em className="text-gold-light not-italic">Dream Home</em>
        </h1>

        <p className="font-display italic text-xl text-slate-light max-w-lg leading-relaxed mb-12"
          style={{ animationDelay: '0.3s' }}>
          Upload inspiration images, describe your vision, and watch AI architect
          and render your perfect home — from floor plan to finished interior.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 items-center"
          style={{ animationDelay: '0.45s' }}>
          <Link href="/design" className="btn-gold text-sm px-10 py-4">
            ✦ Start Designing
          </Link>
          <Link href="/designs" className="btn-outline">
            View Gallery
          </Link>
        </div>

        {/* Stats row */}
        <div className="flex gap-12 mt-20 pt-10 border-t border-slate/10">
          {[
            { val: 'Claude Opus', label: 'Vision AI' },
            { val: 'DALL·E 3', label: 'HD Renders' },
            { val: '5 Views', label: 'Per Design' },
            { val: 'Real-time', label: 'SSE Streaming' },
          ].map(({ val, label }) => (
            <div key={label} className="text-center">
              <div className="font-sans font-semibold text-gold text-sm tracking-wider">{val}</div>
              <div className="text-[0.55rem] tracking-widest text-slate uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Process steps */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pb-24">
        <div className="section-label justify-center text-center mb-12">
          How It Works
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { num: '01', title: 'Upload & Inspire', desc: 'Drop in photos that inspire you — interiors, exteriors, mood boards. Claude Vision analyzes them.' },
            { num: '02', title: 'Configure', desc: 'Set your room requirements, square footage, climate, style preferences and budget tier.' },
            { num: '03', title: 'AI Generates', desc: 'Claude drafts the concept, writes the description, lays out the floor plan and selects materials.' },
            { num: '04', title: 'DALL·E Renders', desc: 'Photorealistic 4K renders of every major view — exterior, living room, kitchen, master suite, courtyard.' },
          ].map(({ num, title, desc }) => (
            <div key={num} className="card card-hover p-5">
              <div className="text-[0.6rem] tracking-widest text-gold/60 mb-3">{num}</div>
              <div className="font-sans font-semibold text-sm text-chalk mb-2">{title}</div>
              <div className="text-[0.65rem] text-slate leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack footer strip */}
      <section className="relative z-10 border-t border-slate/10 py-6 px-8">
        <div className="flex flex-wrap items-center justify-center gap-8 text-[0.55rem] tracking-widest text-slate/50 uppercase">
          {['Claude Opus 4 Vision', 'DALL·E 3 HD', 'Next.js 14', 'TypeScript', 'Prisma ORM', 'PostgreSQL', 'SSE Streaming', 'Tailwind CSS'].map(t => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>
    </main>
  )
}
