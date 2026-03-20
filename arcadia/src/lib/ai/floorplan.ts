// src/lib/ai/floorplan.ts
// Generates a programmatic SVG floor plan based on room requirements.
// In production, replace with a proper constraint-solver (e.g., Floorplanner API, custom algo).

import type { DesignInput } from '@/types'

interface Room {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  type: 'master' | 'living' | 'kitchen' | 'outdoor' | 'utility' | 'bedroom' | 'bath'
  sqft?: number
}

export function generateFloorPlanSvg(input: DesignInput): string {
  const rooms = layoutRooms(input)
  return buildSvg(rooms, input)
}

function layoutRooms(input: DesignInput): Room[] {
  const rooms: Room[] = []
  const { rooms: requestedRooms, bedrooms, squareFootage } = input
  const scale = squareFootage > 4000 ? 1.3 : squareFootage < 2000 ? 0.8 : 1

  // Core rooms always present
  rooms.push({ id: 'living', label: 'LIVING ROOM', x: 290, y: 60, w: Math.round(200 * scale), h: 180, type: 'living', sqft: Math.round(620 * scale) })
  rooms.push({ id: 'kitchen', label: 'KITCHEN', x: 490, y: 190, w: 150, h: 120, type: 'kitchen', sqft: 420 })
  rooms.push({ id: 'dining', label: 'DINING', x: 490, y: 60, w: 150, h: 130, type: 'living', sqft: 380 })
  rooms.push({ id: 'foyer', label: 'FOYER', x: 200, y: 220, w: 90, h: 90, type: 'utility', sqft: 200 })
  rooms.push({ id: 'master', label: 'MASTER SUITE', x: 60, y: 320, w: Math.round(220 * scale), h: 120, type: 'master', sqft: Math.round(680 * scale) })

  // Conditional rooms
  if (requestedRooms.includes('Garage') || requestedRooms.includes('Laundry')) {
    rooms.push({ id: 'garage', label: 'GARAGE', x: 60, y: 220, w: 130, h: 90, type: 'utility', sqft: 580 })
  }
  if (requestedRooms.includes('Laundry')) {
    rooms.push({ id: 'laundry', label: 'LAUNDRY / MUDROOM', x: 380, y: 240, w: 110, h: 70, type: 'utility', sqft: 160 })
  }
  if (requestedRooms.includes('Pool Deck')) {
    rooms.push({ id: 'pool', label: 'POOL & COURTYARD', x: 60, y: 60, w: 230, h: 150, type: 'outdoor', sqft: 1200 })
  }

  // Bedrooms based on count
  for (let i = 0; i < Math.min(bedrooms - 1, 3); i++) {
    rooms.push({
      id: `bed${i + 2}`,
      label: i === 0 && requestedRooms.includes('Home Office') ? 'OFFICE / BED 2' : `BEDROOM ${i + 2}`,
      x: 290 + i * 145,
      y: 320,
      w: 140,
      h: 120,
      type: 'bedroom',
      sqft: 350,
    })
  }

  // Special rooms
  if (requestedRooms.includes('Home Theater')) {
    rooms.push({ id: 'theater', label: 'HOME THEATER', x: 290, y: 240, w: 90, h: 70, type: 'utility', sqft: 280 })
  } else {
    rooms.push({ id: 'powder', label: 'POWDER ROOM', x: 290, y: 240, w: 90, h: 70, type: 'bath', sqft: 60 })
  }

  return rooms
}

function buildSvg(rooms: Room[], input: DesignInput): string {
  const roomsSvg = rooms.map(r => {
    const fillClass = r.type === 'outdoor' ? 'rgba(20,50,40,0.3)' :
      r.type === 'master' ? 'rgba(40,70,120,0.6)' :
      r.type === 'living' ? 'rgba(25,45,90,0.6)' :
      r.type === 'kitchen' ? 'rgba(35,55,110,0.6)' :
      r.type === 'bath' ? 'rgba(30,60,80,0.6)' :
      'rgba(26,49,102,0.6)'

    const strokeColor = r.type === 'outdoor' ? 'rgba(60,150,80,0.5)' : 'rgba(100,140,220,0.7)'

    return `
    <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="2"
      fill="${fillClass}" stroke="${strokeColor}" stroke-width="1.5"/>
    <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - 5}" 
      text-anchor="middle" font-family="monospace" font-size="7" letter-spacing="1.5" fill="rgba(200,169,110,0.8)">${r.label}</text>
    ${r.sqft ? `<text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 10}" 
      text-anchor="middle" font-family="monospace" font-size="6" fill="rgba(107,127,168,0.6)">${r.sqft} sq ft</text>` : ''}
  `
  }).join('')

  const walls = `
    <rect x="60" y="60" width="580" height="380" rx="3" 
      fill="none" stroke="rgba(100,140,220,0.9)" stroke-width="2.5"/>
    <line x1="60" y1="210" x2="290" y2="210" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="60" y1="320" x2="640" y2="320" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="290" y1="60" x2="290" y2="440" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="490" y1="60" x2="490" y2="320" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="190" y1="210" x2="190" y2="320" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="380" y1="210" x2="380" y2="320" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
    <line x1="430" y1="320" x2="430" y2="440" stroke="rgba(100,140,220,0.9)" stroke-width="2"/>
  `

  const compass = `
    <g transform="translate(615,85)">
      <circle cx="0" cy="0" r="16" fill="rgba(26,39,68,0.8)" stroke="rgba(107,127,168,0.3)" stroke-width="1"/>
      <text x="0" y="-20" text-anchor="middle" font-family="monospace" font-size="8" fill="rgba(200,169,110,0.9)">N</text>
      <line x1="0" y1="-12" x2="0" y2="12" stroke="rgba(200,169,110,0.7)" stroke-width="1.5"/>
      <line x1="-12" y1="0" x2="12" y2="0" stroke="rgba(107,127,168,0.5)" stroke-width="1"/>
      <polygon points="0,-10 3,0 0,-4 -3,0" fill="rgba(200,169,110,0.8)"/>
    </g>
  `

  const dimensions = `
    <line x1="60" y1="458" x2="640" y2="458" stroke="rgba(100,140,220,0.4)" stroke-width="0.5" stroke-dasharray="3,3"/>
    <line x1="60" y1="453" x2="60" y2="463" stroke="rgba(100,140,220,0.4)" stroke-width="0.5"/>
    <line x1="640" y1="453" x2="640" y2="463" stroke="rgba(100,140,220,0.4)" stroke-width="0.5"/>
    <text x="350" y="472" text-anchor="middle" font-family="monospace" font-size="6" fill="rgba(100,140,220,0.5)">62'-0"</text>
    <text x="96" y="482" text-anchor="middle" font-family="monospace" font-size="5" fill="rgba(100,140,220,0.4)">SCALE: 1/8" = 1'-0"</text>
    <text x="540" y="482" text-anchor="middle" font-family="monospace" font-size="5" fill="rgba(100,140,220,0.4)">GROUND FLOOR PLAN</text>
  `

  const scaleBar = `
    <g transform="translate(60,447)">
      <line x1="0" y1="0" x2="80" y2="0" stroke="rgba(100,140,220,0.5)" stroke-width="1.5"/>
      <line x1="0" y1="-4" x2="0" y2="4" stroke="rgba(100,140,220,0.5)" stroke-width="1.5"/>
      <line x1="80" y1="-4" x2="80" y2="4" stroke="rgba(100,140,220,0.5)" stroke-width="1.5"/>
      <text x="40" y="-6" text-anchor="middle" font-family="monospace" font-size="5" fill="rgba(100,140,220,0.6)">10'-0"</text>
    </g>
  `

  return `<svg viewBox="0 0 700 500" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;">
  ${roomsSvg}
  ${walls}
  ${compass}
  ${dimensions}
  ${scaleBar}
</svg>`
}
