# LabInsight AI

> 🧬 **AI-powered medical lab report analysis platform** — Upload your lab reports, get instant health insights.

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.8-2D3748)](https://www.prisma.io/)
[![Claude AI](https://img.shields.io/badge/Claude-Sonnet_4-orange)](https://anthropic.com/)

## Overview

LabInsight AI allows patients to upload medical laboratory reports (blood tests, lipid panels, thyroid tests, etc.), extracts structured data using **Google Cloud Document AI**, and generates personalized health improvement suggestions powered by **Anthropic Claude AI**.

### Key Features

- 📤 **Smart Upload** — Drag-and-drop PDF/image upload with instant OCR processing
- 🧠 **AI Insights** — Personalized dietary, lifestyle, and supplement recommendations
- 📊 **Health Trends** — Track parameters over time with interactive charts
- 🔐 **Secure** — HIPAA-aware architecture with AES-256 encryption at rest
- 👥 **Multi-Role** — Patient, Doctor, Lab Admin, and Super Admin dashboards
- 🌙 **Dark Mode** — Beautiful UI with glassmorphism design

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, shadcn/ui |
| State | Zustand, TanStack Query v5 |
| Database | PostgreSQL 15 (Prisma ORM) |
| Queue | BullMQ (Redis-backed) |
| OCR | Google Cloud Document AI |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| Auth | NextAuth.js v5 (Google OAuth + Credentials) |
| Storage | Google Cloud Storage |
| Infra | Docker, Cloud Run, Terraform |

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- (Optional) Google Cloud account + Anthropic API key

### Setup

```bash
# Clone and install
git clone https://github.com/your-org/labinsight-ai.git
cd labinsight-ai
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Start PostgreSQL & Redis
docker-compose up -d

# Push database schema
npm run db:push

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Mode

Set `DEMO_MODE=true` in `.env.local` to run without external API keys. The app will use mock OCR and AI responses for development.

## Project Structure

```
labinsight-ai/
├── apps/web/          # Next.js application
├── apps/worker/       # BullMQ worker service
├── packages/database/ # Prisma schema & client
├── packages/types/    # Shared TypeScript types
├── packages/config/   # Shared configs
├── infra/terraform/   # GCP infrastructure
├── infra/k8s/        # Kubernetes manifests
└── docker-compose.yml # Local development
```

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:migrate` | Run migrations |

## Environment Variables

See [`.env.example`](.env.example) for all required environment variables.

## License

Private — All rights reserved.
