# SkynetOps AI Command Center

A production-grade enterprise AI ops platform combining the aesthetics and functionality of Datadog, Grafana, Kubernetes Dashboard, Splunk, and ServiceNow — in a dark, futuristic sci-fi theme.

## Local Development (VS Code)

### Prerequisites
- Node.js 20+
- pnpm 9+ (`npm install -g pnpm`)
- PostgreSQL 15+ (local or Docker)

### Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd skynetops-ai-command-center

# 2. Install dependencies
pnpm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env and set your DATABASE_URL

# 4. Push database schema
pnpm --filter @workspace/db run push

# 5. Seed the database (optional — realistic demo data)
pnpm --filter @workspace/db run seed

# 6. Start the API server (terminal 1)
pnpm --filter @workspace/api-server run dev

# 7. Start the frontend (terminal 2)
BASE_PATH=/ PORT=5173 pnpm --filter @workspace/skynetops run dev
```

Open http://localhost:5173 in your browser.

### Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/skynetops` |
| `PORT` | API server port | `8080` |
| `NODE_ENV` | Environment | `development` |
| `BASE_PATH` | Frontend base path | `/` |

### Docker (alternative)

```bash
# Start PostgreSQL via Docker
docker run -d \
  --name skynetops-db \
  -e POSTGRES_DB=skynetops \
  -e POSTGRES_USER=skynetops \
  -e POSTGRES_PASSWORD=skynetops \
  -p 5432:5432 \
  postgres:15

# Set DATABASE_URL
export DATABASE_URL=postgresql://skynetops:skynetops@localhost:5432/skynetops
```

## Project Structure

```
skynetops-ai-command-center/
├── artifacts/
│   ├── api-server/          # Express 5 backend API
│   │   └── src/
│   │       ├── routes/      # All API route handlers
│   │       │   ├── dashboard.ts
│   │       │   ├── services.ts
│   │       │   ├── incidents.ts
│   │       │   ├── alerts.ts
│   │       │   ├── logs.ts
│   │       │   ├── kubernetes.ts
│   │       │   ├── deployments.ts
│   │       │   ├── forecasting.ts
│   │       │   ├── executive.ts
│   │       │   ├── servicenow.ts
│   │       │   └── copilot.ts
│   │       └── index.ts
│   └── skynetops/           # React + Vite frontend
│       └── src/
│           ├── pages/       # 12 application pages
│           │   ├── Dashboard.tsx
│           │   ├── Services.tsx
│           │   ├── Incidents.tsx
│           │   ├── IncidentDetail.tsx
│           │   ├── Alerts.tsx
│           │   ├── Logs.tsx
│           │   ├── Kubernetes.tsx
│           │   ├── Deployments.tsx
│           │   ├── DigitalTwin.tsx
│           │   ├── Forecasting.tsx
│           │   ├── Executive.tsx
│           │   └── ServiceNow.tsx
│           ├── components/
│           │   ├── layout/  # Sidebar, Header, AppLayout
│           │   ├── ui/      # shadcn/ui components
│           │   └── CopilotChat.tsx
│           ├── App.tsx
│           └── index.css    # Dark sci-fi theme
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec (source of truth)
│   │   └── openapi.yaml
│   ├── api-client-react/    # Auto-generated React Query hooks (Orval)
│   ├── api-zod/             # Auto-generated Zod schemas (Orval)
│   └── db/                  # Drizzle ORM schema + migrations
│       └── src/schema.ts
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TypeScript 5.9 |
| Styling | Tailwind CSS v4, Framer Motion, Recharts |
| Routing | Wouter |
| Data Fetching | TanStack React Query v5 |
| Backend | Express 5, Node.js 24 |
| Database | PostgreSQL 15 + Drizzle ORM |
| Validation | Zod v4, drizzle-zod |
| API Contract | OpenAPI 3.1 → Orval codegen |
| Package Manager | pnpm workspaces |

## Available Pages

| Route | Page | Description |
|---|---|---|
| `/` | Dashboard | Real-time KPIs + 8 metric sparklines |
| `/services` | Services | Health table for all microservices |
| `/incidents` | Incidents | AI-triaged incident list |
| `/incidents/:id` | Incident RCA | Deep root-cause analysis view |
| `/alerts` | Alerts | Live alert feed with acknowledge |
| `/logs` | Logs | Searchable logs + AI analysis |
| `/kubernetes` | Kubernetes | Cluster management with approval gates |
| `/deployments` | Deployments | Code defect intelligence diff view |
| `/digital-twin` | Digital Twin | Animated SVG dependency graph |
| `/forecasting` | Forecasting | 15m/30m/60m AI predictions |
| `/executive` | Executive | SLA/MTTR/error budget + trends |
| `/servicenow` | ServiceNow | Ticket management |

## API Codegen

The API client is auto-generated from the OpenAPI spec. After modifying `lib/api-spec/openapi.yaml`, regenerate:

```bash
pnpm --filter @workspace/api-spec run codegen
```

This updates both `lib/api-client-react/src/generated/api.ts` and `lib/api-zod/src/generated/`.

## User Preferences

- Use monorepo pnpm workspace conventions
- Dark sci-fi theme (electric blue neon, glassmorphism panels)
- All API actions (K8s restart/scale/delete) require approval modal with reason
