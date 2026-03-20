// src/app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Space_Mono, Syne } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
})

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '800'],
  variable: '--font-syne',
})

export const metadata: Metadata = {
  title: 'ARCADIA — AI Dream Home Generator',
  description: 'Upload inspiration images, describe your vision, and let AI architect and render your perfect home — from floor plan to finished interior.',
  keywords: ['AI architecture', 'dream home', 'floor plan generator', 'interior design AI'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${spaceMono.variable} ${syne.variable}`}>
      <body className="bg-ink text-chalk font-mono antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
