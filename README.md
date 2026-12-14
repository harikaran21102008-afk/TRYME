# ScopeGuard

**Zero-Assumption Project Brief & Scope Auditor**

ScopeGuard turns unstructured, vague client messages (emails, Slack threads, or chat briefs) into structured project briefs. Every confirmed fact and ambiguous phrase is traced directly to an exact substring in the source text, while missing decisions are explicitly marked as **To be confirmed**.

## Features

- **Deterministic Source Inspector:** Highlights confirmed deliverables, integrations, constraints, and vague/unclear buzzwords with exact substring citations (`text.slice(start, end)`) and negation detection (`Out of Scope`).
- **6-Pillar Scope Audit:** Evaluates requests across *Scope & Deliverables*, *Features & Functionality*, *Timeline & Deadlines*, *Content & Assets Ownership*, *Budget & Constraints*, and *Definition of Done / Acceptance*.
- **Interactive Draft Brief & Checklist:** Auto-generates an editable project brief, deliverables checklist, and targeted client clarification questions.
- **Custom Keyword Rules:** Configure domain-specific confirmed and unclear keyword rules mapped to pillars.
- **Persistence & Sharing:** Runs standalone in the browser via `localStorage` or connects to the included Express API (`server/index.js`, Vercel serverless entry `api/index.js`) for saved audit history and shareable `?brief=<id>` links.
- **Export & Print:** Export briefs to Markdown, copy client clarification questions, or print a formatted brief view.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Backend / Serverless:** Express 5 (`server/index.js`, `api/index.js`, `vercel.json`)
- **Testing:** Vitest

## Project Structure

```text
├── api/index.js                # Vercel serverless Express entry point
├── server/
│   ├── index.js                # Express API routes & local server
│   ├── store.js                # JSON file store (uses /tmp on Vercel)
│   ├── data/db.json            # Local persistence store
│   └── api.test.js             # Express API unit tests
├── src/
│   ├── components/             # UI components (auditor, editor, landing page, etc.)
│   ├── data/samples.js         # Built-in sample client requests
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
└── vite.config.js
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

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and uptime |
| `POST` | `/api/analyze` | Analyze raw request text with active rules |
| `GET` | `/api/history` | List saved audit snapshots |
| `GET` | `/api/history/:id` | Retrieve a saved brief and re-run analysis |
| `POST` | `/api/history` | Save an audit snapshot |
| `DELETE` | `/api/history/:id` | Delete a saved snapshot |
| `GET` | `/api/rules` | Get custom keyword rules |
| `PUT` | `/api/rules` | Update custom keyword rules |
