# ARCADIA — AI Dream Home Generator

A full-stack Next.js application that lets users generate photorealistic dream homes using Claude Vision for image analysis, Claude Opus for architectural concept generation, and DALL·E 3 for HD renders.

---

## ✦ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) + TypeScript |
| **Styling** | Tailwind CSS with custom design tokens |
| **Database** | PostgreSQL via Prisma ORM |
| **AI — Vision & Text** | Anthropic Claude Opus (claude-opus-4-5) |
| **AI — Image Generation** | OpenAI DALL·E 3 (1792×1024 HD) |
| **Streaming** | Server-Sent Events (SSE) for real-time progress |
| **File Upload** | react-dropzone + FormData API |
| **Image Storage** | Base64 in DB (swap for S3 in production) |

---

## 🗂 Project Structure

```
arcadia/
├── prisma/
│   ├── schema.prisma          # DB models: Design, InspirationImage, DesignRender
│   └── seed.ts                # Demo data seeder
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout (fonts, metadata)
│   │   ├── globals.css        # Tailwind + custom CSS
│   │   ├── page.tsx           # Landing page
│   │   ├── design/
│   │   │   ├── page.tsx       # Multi-step wizard (client)
│   │   │   └── [id]/page.tsx  # Results page (server)
│   │   ├── designs/page.tsx   # Gallery page (server)
│   │   └── api/
│   │       ├── designs/       # POST create / GET list
│   │       │   └── [id]/      # GET single / DELETE
│   │       ├── upload/        # POST image upload
│   │       └── generate/      # POST → SSE stream pipeline
│   ├── components/
│   │   ├── design/
│   │   │   ├── StepInspire.tsx    # Step 1: images + style
│   │   │   ├── StepConfigure.tsx  # Step 2: specs + rooms
│   │   │   └── DesignResults.tsx  # Full results view
│   │   └── generate/
│   │       └── GeneratingScreen.tsx  # SSE progress UI
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── claude.ts      # Vision analysis + concept + materials
│   │   │   ├── dalle.ts       # DALL·E 3 render generation
│   │   │   └── floorplan.ts   # SVG floor plan generator
│   │   ├── db/
│   │   │   └── prisma.ts      # Singleton Prisma client
│   │   └── utils/
│   │       └── index.ts       # cn(), fileToBase64(), SSE helpers
│   └── types/
│       └── index.ts           # All TypeScript interfaces
```

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd arcadia
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in:

```env
# PostgreSQL — use Supabase, Neon, Railway, or local
DATABASE_URL="postgresql://user:pass@host:5432/arcadia"

# Anthropic (Claude Vision + concept generation)
ANTHROPIC_API_KEY="sk-ant-..."

# OpenAI (DALL·E 3 renders)
OPENAI_API_KEY="sk-..."
```

### 3. Set up the database

```bash
# Push schema to your database
npm run db:push

# Optional: seed with demo data
npm run db:seed
```

### 4. Run development server

```bash
npm run dev
```

Visit http://localhost:3000

---

## 🔄 AI Pipeline Flow

```
User Input
    │
    ▼
POST /api/designs          ← Create DB record (status: PENDING)
    │
    ▼
POST /api/upload           ← Upload inspiration images to DB
    │
    ▼
POST /api/generate         ← SSE stream begins
    │
    ├── Claude Vision       ← Analyze inspiration images
    │   └── Extract: styles, colors, materials, mood
    │
    ├── Claude Opus         ← Generate concept name + description
    │   └── 3-paragraph architectural narrative
    │
    ├── Floor Plan Gen      ← Programmatic SVG (constraint-based layout)
    │   └── Rooms positioned by requirements
    │
    ├── Claude Opus         ← Generate material palette (8 materials + hex)
    │
    ├── Claude Opus         ← Generate 5 DALL·E prompts (one per view)
    │
    ├── DALL·E 3 ×5         ← Render: exterior, living, kitchen, pool, bedroom
    │   └── 1792×1024 HD, natural style, photorealistic
    │
    └── SSE complete event  ← Redirect to /design/[id]
```

Each stage streams progress via SSE to update the UI in real time.

---

## 📡 API Reference

### `POST /api/designs`
Create a new design record.
```json
{
  "visionText": "...",
  "architecturalStyle": ["Mediterranean"],
  "squareFootage": 3200,
  "bedrooms": 3,
  "rooms": ["Master Suite", "Living Room"]
}
```
Returns: `{ "id": "clxxx...", "status": "PENDING" }`

### `POST /api/upload`
Upload inspiration images (multipart/form-data).
Fields: `designId`, `files[]`

### `POST /api/generate`
Start the AI generation pipeline. Returns an SSE stream.
```json
{ "designId": "...", "input": { ... } }
```

SSE Events:
- `stages_init` — list of stages with initial status
- `stage_update` — `{ stageId, status: 'active'|'done'|'error' }`
- `render_ready` — `{ render: { imageUrl, viewType, label } }`
- `complete` — final design data
- `error` — `{ message }`

### `GET /api/designs`
List all designs (paginated).

### `GET /api/designs/[id]`
Get a single design with renders.

### `DELETE /api/designs/[id]`
Delete a design and all related data.

---

## 🏗 Production Deployment

### Database
Use [Supabase](https://supabase.com), [Neon](https://neon.tech), or [Railway](https://railway.app) for hosted PostgreSQL.

### Image Storage (upgrade from base64)
Replace base64 storage with AWS S3 or Cloudflare R2:

```typescript
// In /api/upload/route.ts, replace:
const dataUrl = `data:${file.type};base64,${base64}`

// With S3 upload:
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
const s3 = new S3Client({ region: process.env.AWS_REGION })
await s3.send(new PutObjectCommand({
  Bucket: process.env.AWS_S3_BUCKET,
  Key: `inspirations/${uuid()}`,
  Body: Buffer.from(buffer),
  ContentType: file.type,
}))
```

### Deploy to Vercel
```bash
npx vercel --prod
```

Set all env vars in Vercel dashboard. The SSE streaming works on Vercel Edge with `runtime = 'edge'` if needed.

### DALL·E Rate Limits
- Tier 1: 5 images/min, 100/day
- Tier 2: 50 images/min (apply after $50 spend)
- Current code batches in groups of 2 with 1.5s delay

---

## 🗺 Roadmap

- [ ] Auth (NextAuth.js) — user accounts + design history
- [ ] S3 image storage — replace base64
- [ ] Floor plan v2 — use constraint solver for real room adjacency
- [ ] 3D walkthrough — Three.js first-person view of generated home
- [ ] Style variants — regenerate individual renders with tweaks
- [ ] PDF export — full design package with specs + renders
- [ ] Sharing — public design URLs

---

## License

MIT
