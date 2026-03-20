'use client'
// src/components/design/StepInspire.tsx

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { X, Upload } from 'lucide-react'
import { fileToBase64 } from '@/lib/utils'
import type { DesignInput, UploadedImage } from '@/types'
import { v4 as uuid } from 'uuid'

const ARCH_STYLES = [
  'Mediterranean', 'Modern Minimalist', 'Japandi', 'Farmhouse',
  'Art Deco', 'Biophilic', 'Brutalist', 'Scandinavian',
  'Tudor Revival', 'Tropical', 'Mid-Century', 'Industrial',
  'Prairie Style', 'Craftsman', 'Contemporary', 'Wabi-Sabi',
]

const AMBIANCE_TAGS = [
  'Warm & Earthy', 'Cool & Airy', 'Dark & Moody', 'Light & Coastal',
  'Maximalist', 'Austere', 'Cozy & Layered', 'Gallery-Like',
  'Rustic Luxe', 'Zen Minimal', 'Hollywood Regency', 'Organic Modern',
]

interface Props {
  input: DesignInput
  onChange: (partial: Partial<DesignInput>) => void
  onNext: () => void
}

export default function StepInspire({ input, onChange, onNext }: Props) {
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true)
    try {
      const newImages: UploadedImage[] = await Promise.all(
        acceptedFiles.slice(0, 10 - input.inspirationImages.length).map(async (file) => ({
          id: uuid(),
          dataUrl: await fileToBase64(file),
          mimeType: file.type,
          size: file.size,
          name: file.name,
        }))
      )
      onChange({ inspirationImages: [...input.inspirationImages, ...newImages] })
    } finally {
      setUploading(false)
    }
  }, [input.inspirationImages, onChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 10,
    maxSize: 10 * 1024 * 1024,
  })

  const removeImage = (id: string) => {
    onChange({ inspirationImages: input.inspirationImages.filter(i => i.id !== id) })
  }

  const toggleStyle = (style: string) => {
    const current = input.architecturalStyle
    onChange({
      architecturalStyle: current.includes(style)
        ? current.filter(s => s !== style)
        : [...current, style],
    })
  }

  const toggleAmbiance = (tag: string) => {
    const current = input.ambianceTags
    onChange({
      ambianceTags: current.includes(tag)
        ? current.filter(t => t !== tag)
        : [...current, tag],
    })
  }

  const canProceed = input.visionText.length > 10 || input.architecturalStyle.length > 0

  return (
    <div className="animate-in space-y-6">
      <div className="mb-8">
        <p className="text-[0.6rem] tracking-[0.35em] text-gold uppercase mb-2">Step 1 of 2</p>
        <h2 className="font-display font-light text-4xl">
          Inspire <em>Your Vision</em>
        </h2>
        <p className="font-display italic text-slate-light mt-2">
          Upload reference images and describe your dream home
        </p>
      </div>

      {/* Image upload */}
      <div className="card p-5">
        <div className="section-label">Inspiration Images</div>

        <div
          {...getRootProps()}
          className={`border border-dashed rounded-sm p-8 text-center cursor-pointer transition-all duration-300
            ${isDragActive
              ? 'border-gold bg-gold/5'
              : 'border-slate/30 hover:border-gold/40 hover:bg-gold/[0.02]'}`}
        >
          <input {...getInputProps()} />
          <Upload className="w-8 h-8 mx-auto mb-3 text-slate/50" />
          <p className="text-sm text-slate-light font-medium">
            {isDragActive ? 'Drop your images here' : 'Drop images here or click to browse'}
          </p>
          <p className="text-[0.6rem] text-slate/50 mt-2 tracking-wider">
            JPG, PNG, WEBP · Up to 10 images · 10MB each
          </p>
          {uploading && (
            <p className="text-[0.6rem] text-gold tracking-widest mt-3 animate-pulse">
              PROCESSING…
            </p>
          )}
        </div>

        {input.inspirationImages.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4">
            {input.inspirationImages.map(img => (
              <div key={img.id} className="relative group aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.dataUrl}
                  alt="Inspiration"
                  className="w-full h-full object-cover rounded-sm border border-slate/20"
                />
                <button
                  onClick={() => removeImage(img.id)}
                  className="absolute top-1 right-1 w-5 h-5 bg-accent/90 rounded-full
                    items-center justify-center hidden group-hover:flex
                    text-white text-[0.6rem] transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vision text */}
      <div className="card p-5">
        <div className="section-label">Describe Your Vision</div>
        <textarea
          value={input.visionText}
          onChange={e => onChange({ visionText: e.target.value })}
          rows={5}
          placeholder="A sun-drenched Mediterranean villa with terracotta tiles, arched doorways, and a courtyard pool overlooking the sea. Warm ochre walls softened by bougainvillea. Open-plan living that flows seamlessly into outdoor entertaining spaces…"
          className="w-full bg-transparent border-none outline-none resize-none
            font-display italic text-lg text-chalk/90 leading-relaxed
            placeholder:text-slate/40"
        />
        <div className="text-right text-[0.55rem] text-slate/40 mt-2">
          {input.visionText.length} chars
        </div>
      </div>

      {/* Architectural styles */}
      <div className="card p-5">
        <div className="section-label">Architectural Style</div>
        <div className="flex flex-wrap gap-2">
          {ARCH_STYLES.map(style => (
            <button
              key={style}
              onClick={() => toggleStyle(style)}
              className={`tag-pill ${input.architecturalStyle.includes(style) ? 'selected' : ''}`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* Ambiance */}
      <div className="card p-5">
        <div className="section-label">Interior Ambiance</div>
        <div className="flex flex-wrap gap-2">
          {AMBIANCE_TAGS.map(tag => (
            <button
              key={tag}
              onClick={() => toggleAmbiance(tag)}
              className={`tag-pill ${input.ambianceTags.includes(tag) ? 'selected' : ''}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Next */}
      <div className="flex justify-end pt-2">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="btn-gold px-10"
        >
          Next — Configure →
        </button>
      </div>
    </div>
  )
}
