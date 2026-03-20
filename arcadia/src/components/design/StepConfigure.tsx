'use client'
// src/components/design/StepConfigure.tsx

import type { DesignInput } from '@/types'

const ALL_ROOMS = [
  'Master Suite', 'Living Room', 'Kitchen', 'Guest Bedroom',
  'Home Office', 'Library', 'Wine Cellar', 'Home Theater',
  'Gym', 'Laundry', 'Garage', 'Pool Deck', 'Sauna', 'Mudroom',
]

const LOT_TYPES = [
  'Suburban Lot (0.25 – 0.5 acres)',
  'Large Lot (0.5 – 2 acres)',
  'Estate (2+ acres)',
  'Narrow Urban Lot',
  'Hillside / Sloped Terrain',
  'Waterfront',
  'Rural / Remote',
]

const CLIMATES = [
  'Warm, Sunny Climate',
  'Temperate / Four Seasons',
  'Cold / Nordic',
  'Tropical / Humid',
  'Arid / Desert',
  'Mediterranean',
]

const ORIENTATIONS = [
  'Southern Exposure (main living south-facing)',
  'East-West Orientation',
  'View-Optimized Orientation',
  'Privacy-First Orientation',
]

const SUSTAINABILITY = [
  'Solar Panels', 'Rainwater Collection', 'Passive Cooling',
  'Green Roof', 'EV Charging', 'Heat Pump', 'Gray Water System',
  'Smart Home', 'Triple Glazing', 'Geothermal Heating',
]

const BUDGET_TIERS = [
  'Standard ($200–350/sqft)',
  'Premium ($350–600/sqft)',
  'Luxury ($600–1,000/sqft)',
  'Ultra-Luxury ($1,000+/sqft)',
]

interface Props {
  input: DesignInput
  onChange: (partial: Partial<DesignInput>) => void
  onBack: () => void
  onGenerate: () => void
}

export default function StepConfigure({ input, onChange, onBack, onGenerate }: Props) {
  const toggleRoom = (room: string) => {
    const current = input.rooms
    onChange({
      rooms: current.includes(room) ? current.filter(r => r !== room) : [...current, room],
    })
  }

  const toggleSustainability = (feat: string) => {
    const current = input.sustainabilityFeatures
    onChange({
      sustainabilityFeatures: current.includes(feat) ? current.filter(f => f !== feat) : [...current, feat],
    })
  }

  return (
    <div className="animate-in space-y-6">
      <div className="mb-8">
        <p className="text-[0.6rem] tracking-[0.35em] text-gold uppercase mb-2">Step 2 of 2</p>
        <h2 className="font-display font-light text-4xl">
          Configure <em>Your Home</em>
        </h2>
        <p className="font-display italic text-slate-light mt-2">
          Set your spatial requirements and site conditions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Size sliders */}
        <div className="card p-5">
          <div className="section-label">Size & Scale</div>
          <div className="space-y-5">
            <SliderField
              label="Square Footage"
              value={input.squareFootage}
              min={800} max={12000} step={200}
              display={v => `${v.toLocaleString()} sq ft`}
              onChange={v => onChange({ squareFootage: v })}
            />
            <SliderField
              label="Bedrooms"
              value={input.bedrooms}
              min={1} max={8} step={1}
              display={v => `${v} bed`}
              onChange={v => onChange({ bedrooms: v })}
            />
            <SliderField
              label="Bathrooms"
              value={input.bathrooms}
              min={1} max={8} step={0.5}
              display={v => `${v} bath`}
              onChange={v => onChange({ bathrooms: v })}
            />
            <SliderField
              label="Stories"
              value={input.stories}
              min={1} max={4} step={1}
              display={v => `${v} ${v === 1 ? 'story' : 'stories'}`}
              onChange={v => onChange({ stories: v })}
            />
          </div>
        </div>

        {/* Rooms */}
        <div className="card p-5">
          <div className="section-label">Rooms & Spaces</div>
          <div className="grid grid-cols-2 gap-y-1 gap-x-3">
            {ALL_ROOMS.map(room => (
              <label key={room} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                <div
                  onClick={() => toggleRoom(room)}
                  className={`w-4 h-4 border rounded-sm flex-shrink-0 flex items-center justify-center
                    transition-all duration-150 cursor-pointer
                    ${input.rooms.includes(room)
                      ? 'bg-gold border-gold'
                      : 'border-slate/40 group-hover:border-slate-light'}`}
                >
                  {input.rooms.includes(room) && (
                    <svg className="w-2.5 h-2.5 text-ink" fill="none" viewBox="0 0 12 12">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span
                  onClick={() => toggleRoom(room)}
                  className={`text-[0.65rem] tracking-wide cursor-pointer transition-colors
                    ${input.rooms.includes(room) ? 'text-chalk' : 'text-slate group-hover:text-slate-light'}`}
                >
                  {room}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Site & setting */}
        <div className="card p-5">
          <div className="section-label">Site & Setting</div>
          <div className="space-y-3">
            <SelectField
              label="Lot Type"
              value={input.lotType}
              options={LOT_TYPES}
              onChange={v => onChange({ lotType: v })}
            />
            <SelectField
              label="Climate"
              value={input.climate}
              options={CLIMATES}
              onChange={v => onChange({ climate: v })}
            />
            <SelectField
              label="Orientation"
              value={input.orientation}
              options={ORIENTATIONS}
              onChange={v => onChange({ orientation: v })}
            />
          </div>
        </div>

        {/* Sustainability */}
        <div className="card p-5">
          <div className="section-label">Sustainability</div>
          <div className="flex flex-wrap gap-2">
            {SUSTAINABILITY.map(feat => (
              <button
                key={feat}
                onClick={() => toggleSustainability(feat)}
                className={`tag-pill ${input.sustainabilityFeatures.includes(feat) ? 'selected' : ''}`}
              >
                {feat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Budget tier */}
      <div className="card p-5">
        <div className="section-label">Build Budget</div>
        <div className="flex flex-wrap gap-2">
          {BUDGET_TIERS.map(tier => (
            <button
              key={tier}
              onClick={() => onChange({ budgetTier: tier })}
              className={`tag-pill ${input.budgetTier === tier ? 'selected' : ''}`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Estimated cost preview */}
      <div className="card p-4 border-gold/20 bg-gold/[0.03]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.55rem] tracking-widest text-slate uppercase mb-1">Estimated Build Cost</p>
            <p className="font-display text-2xl text-gold-light">
              {formatEstimate(input.squareFootage, input.budgetTier)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[0.55rem] tracking-widest text-slate uppercase mb-1">Total Area</p>
            <p className="font-display text-2xl text-gold-light">
              {input.squareFootage.toLocaleString()} <span className="text-base text-slate">sq ft</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[0.55rem] tracking-widest text-slate uppercase mb-1">Rooms Selected</p>
            <p className="font-display text-2xl text-gold-light">
              {input.rooms.length}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button onClick={onBack} className="btn-outline flex-none">
          ← Back
        </button>
        <button onClick={onGenerate} className="btn-gold flex-1">
          ✦ Generate My Dream Home
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function SliderField({
  label, value, min, max, step, display, onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex justify-between text-[0.6rem] mb-2">
        <span className="text-slate tracking-wider">{label.toUpperCase()}</span>
        <span className="text-gold font-mono">{display(value)}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  )
}

function SelectField({
  label, value, options, onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  return (
    <div>
      <p className="text-[0.55rem] tracking-widest text-slate uppercase mb-1.5">{label}</p>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-blueprint/40 border border-slate/30 text-slate-light
          font-mono text-[0.65rem] px-3 py-2 rounded-sm outline-none
          focus:border-gold/50 transition-colors cursor-pointer"
      >
        {options.map(opt => (
          <option key={opt} value={opt} className="bg-blueprint">
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}

function formatEstimate(sqft: number, tier: string): string {
  const rate = tier.includes('Ultra') ? 1200 : tier.includes('Luxury') ? 800 : tier.includes('Premium') ? 475 : 275
  const total = sqft * rate
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(total)
}
