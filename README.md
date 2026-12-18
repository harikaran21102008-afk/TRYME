# ScopeGuard

**Zero-Assumption Project Brief & Scope Auditor**

ScopeGuard turns unstructured, vague client messages (emails, Slack threads, or chat briefs) into structured project briefs. Every confirmed fact and ambiguous phrase is traced directly to an exact substring in the source text, while missing decisions are explicitly marked as **To be confirmed**.

## Features

- **Deterministic Source Inspector:** Highlights confirmed deliverables, integrations, constraints, and vague/unclear buzzwords with exact substring citations (`text.slice(start, end)`) and negation detection (`Out of Scope`).
- **6-Pillar Scope Audit:** Evaluates requests across *Scope & Deliverables*, *Features & Functionality*, *Timeline & Deadlines*, *Content & Assets Ownership*, *Budget & Constraints*, and *Definition of Done / Acceptance*.
- **Interactive Project Summary & Questions:** Auto-generates an editable project summary, deliverables checklist, and prioritized follow-up questions. Clients opening a shared `?brief=<id>` link can answer questions inline and save or copy their replies.
- **Shared Rule Engine (JS & Rust):** Both the client/Node analyzer and the Rust Axum server compile from one shared rule specification (`src/data/rules.json`).
- **Persistence & Sharing:** Runs standalone in the browser via `localStorage`, locally via Rust Axum (`rust/`) or Express (`server/index.js`), on Vercel (`api/index.js`), or on **Cloudflare Workers with Static Assets** (`worker/index.js`, with optional Workers KV persistence via `SCOPEGUARD_KV`).
- **Export & Print:** Export briefs to Markdown, copy answers or follow-up questions, or print a formatted brief view.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Backend / Edge:** Rust Axum (`rust/`), Express 5 (`server/index.js`, `api/index.js`, `vercel.json`), & Cloudflare Workers with Static Assets (`worker/index.js`, `wrangler.jsonc`)
- **Testing:** Vitest & Cargo (`cargo test`)

## Project Structure

```text
├── api/index.js                # Vercel serverless Express entry point
├── rust/
│   ├── Cargo.toml              # Rust Axum server & analyzer crate
│   └── src/
│       ├── main.rs             # Axum API routes, static SPA serving & integration tests
│       ├── analyzer.rs         # Rust port powered by shared src/data/rules.json
│       └── store.rs            # Mutex-guarded JSON file persistence
├── server/
│   ├── apiCore.js              # Shared runtime-agnostic API router
│   ├── index.js                # Express API routes & local server
│   ├── store.js                # JSON file store (uses /tmp on Vercel)
│   ├── data/db.json            # Local persistence store
│   └── api.test.js             # Express API unit tests
├── worker/
│   ├── index.js                # Cloudflare Worker fetch entrypoint (/api/* + ASSETS)
│   ├── store.js                # Workers KV + memory fallback store
│   └── worker.test.js          # Cloudflare Worker unit tests
├── src/
│   ├── components/             # UI components (auditor, summary editor, shared brief, etc.)
│   ├── data/
│   │   ├── rules.json          # Single source of truth for pillars & regex rules (JS + Rust)
│   │   └── samples.js          # Built-in sample client requests
│   ├── hooks/useLocalStorage.js
│   ├── utils/
│   │   ├── briefAnalyzer.js    # Deterministic NLP/rule-based analyzer
│   │   ├── briefAnalyzer.test.js
│   │   ├── briefExport.js      # Markdown & question export helpers
│   │   └── apiClient.js        # Frontend API client
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
└── wrangler.jsonc              # Cloudflare Workers + Static Assets config
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install Dependencies

```bash
npm install
```

### Run Locally

Start the frontend dev server (proxies `/api` requests to `http://localhost:3001`):

```bash
npm run dev
```

Optionally, start the Express backend API in a separate terminal:

```bash
npm run server
```

### Run Tests & Production Build

```bash
npm test
npm run build
```

### Run with Rust (`Axum`) Server

Build and test the Rust server (serves both `dist/` and `/api/*` on port `5173` by default):

```bash
cd rust
cargo test
cargo build --release
cd ..
./rust/target/x86_64-pc-windows-gnullvm/release/scopeguard-server.exe
```

Set `SCOPEGUARD_HOST=127.0.0.1` for a loopback-only Rust server. The default is `0.0.0.0`. Other optional variables include `PORT` (default `5173`), `SCOPEGUARD_DB_PATH` (default `server/data/db.json`), `SCOPEGUARD_DIST_DIR` (default `dist`).

## Deploy to Cloudflare Workers

ScopeGuard is configured in `wrangler.jsonc` for **Cloudflare Workers with Static Assets** (`dist/` served via `ASSETS` with SPA routing, and `/api/*` handled by `worker/index.js`).

### Local Worker Preview & CLI Deploy

```bash
npm run cf:dev
npm run cf:deploy
```

### Deploy from GitHub (Cloudflare Workers Builds)

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and select your repository.
2. Use:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
3. Deploy — `/api/health`, `/api/analyze`, `/api/history`, and `/api/rules` work immediately out of the box.

### Optional: Durable Workers KV Persistence

Without a KV binding, the Worker uses isolate memory (while the browser also persists history and custom rules in `localStorage`). For durable edge storage across deployments:

1. Create a KV namespace:
   ```bash
   npx wrangler kv namespace create SCOPEGUARD_KV
   ```
2. Uncomment the `kv_namespaces` block in `wrangler.jsonc` and paste your namespace ID (or bind `SCOPEGUARD_KV` in the Cloudflare dashboard under **Settings → Bindings**).

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and uptime |
| `POST` | `/api/analyze` | Analyze raw request text with active rules |
| `GET` | `/api/history` | List saved audit snapshots |
| `GET` | `/api/history/:id` | Retrieve a saved brief and re-run analysis |
| `POST` | `/api/history` | Save an audit snapshot |
| `PATCH` | `/api/history/:id` | Persist client answers, edits, or checklist updates |
| `DELETE` | `/api/history/:id` | Delete a saved snapshot |
| `GET` | `/api/rules` | Get custom keyword rules |
| `PUT` | `/api/rules` | Update custom keyword rules |

## Light interface and local preview

Run `npm ci` and `npm run build` from the repository root. With Rust installed, run the following in PowerShell from the same directory.

```powershell
$env:SCOPEGUARD_HOST = '127.0.0.1'
$env:SCOPEGUARD_DB_PATH = '.local/db.json'
cargo run --release --locked --manifest-path rust/Cargo.toml
```

Visit [localhost](http://localhost:5173/). Use **Start an audit** for an empty workspace or **Try this sample** to inspect a prefilled message. **Save brief** opens the history drawer. Give your work a name and press **Save** before reloading. A localhost sharing URL is accessible only on the machine running the service.

The interactive homepage uses a lazy-loaded Three.js scene. Reduced motion, data saving and unavailable WebGL use an SVG fallback. Inter and Fraunces are bundled locally. Run `npm test` for the interface and analyzer tests and `cargo test --locked --manifest-path rust/Cargo.toml` for the Rust suite.
