# TubeMind RAG — YouTube Video Question-Answering Studio

## Introduction

**TubeMind RAG** is a production-ready, Apple-inspired dark SaaS React frontend for a **Retrieval-Augmented Generation (RAG) YouTube Video Question-Answering** platform. Designed for live project demonstrations and academic evaluation, it transforms long-form YouTube videos into an interactive, searchable knowledge base.

While backend operations are simulated in-browser using a decoupled mock service layer (`src/services/ragService.ts`), the entire frontend is architected with strict TypeScript contracts so it can be seamlessly connected to a real Python backend (`FastAPI`, `youtube-transcript-api`, `LangChain`, `all-MiniLM-L6-v2`, `FAISS`, and `OpenAI gpt-4o-mini`) without redesigning any UI components.

---

## Features

- **Preloaded YouTube Demos & Offline Showcase:** Includes 4 curated technical videos with ready-to-click YouTube URL pills and one-click **Launch Live Q&A Demo** / **Load Demo** actions that immediately populate transcripts, vector chunks, Q&A responses, and AI Studio outputs offline.
- **Complete 7-Stage RAG Pipeline Monitor:** Real-time visual simulation of video URL ingestion, caption extraction & noise cleaning, 500/80 recursive chunking, 384-d dense embedding, FAISS vector persistence, semantic retriever warmup, and grounded LLM readiness.
- **Interactive RAG Q&A Chat & Source Attribution:** Split-pane workspace featuring adjustable `Top-K` (`k=2, 3, 4`) retrieval depth, loading skeletons, deterministic out-of-scope abstention badges, clickable video timestamps, and a **Source Attribution** drawer displaying cosine similarity scores and retrieved transcript excerpts.
- **Transcript & Vector Chunk Explorer:** Searchable viewer with a toggle between **Raw Captions** (highlighting `[Music]` / `[Applause]` tags) and **Cleaned Prose**, plus a chunk inspector showing character offsets, token counts, and 384-d embedding vector previews.
- **AI Generation Studio:** On-demand demo generators for **Executive Summaries**, **Key Takeaways**, **Smart FAQs**, and **Chapter Breakdowns** with skeleton states and clipboard export.
- **Mock Authentication:** Functional simulated **Login / Logout** flow (`AuthModal.tsx`) with one-click demo profiles, custom sign-in, and a live user profile indicator in the Sidebar and Topbar.
- **Interactive Hover Graphics & Apple-Inspired Polish:** Delegated cursor-tracking radial spotlight glow (`--glow-x`, `--glow-y`), illuminated glass borders, smooth elevation transitions, native `<dialog>` YouTube timestamp preview modal, and toast notifications.

---

## Project Workflow

The application simulates a two-phase RAG architecture from YouTube URL input to grounded answer generation:

1. **Video URL Input & Validation (`extractYouTubeId`)**
   - The user pastes a `youtube.com/watch?v=...` or `youtu.be/...` URL (or clicks a preloaded demo link). A regex parser extracts the 11-character video ID and catches malformed URLs before any processing begins.
2. **Caption Ingestion & Noise Normalization (`transcript.py` simulation)**
   - Extracts public captions without downloading heavy video or audio streams, stripping bracketed noise tags such as `[Music]` and `[Applause]` and collapsing irregular whitespace.
3. **Recursive Text Chunking (`embeddings.py` simulation)**
   - Segments cleaned prose using `CHUNK_SIZE = 500` characters and `CHUNK_OVERLAP = 80` characters (nominal stride $\Delta = 420$ characters) to preserve single-idea semantic focus.
4. **Dense Embedding & FAISS Indexing (`vectorstore/` simulation)**
   - Encodes chunks into 384-dimensional dense vectors (`all-MiniLM-L6-v2` on CPU) and persists them in a local `FAISS IndexFlatL2` vector store.
5. **Semantic Retrieval (`rag.py` simulation)**
   - At query time, the user's question is embedded into the same 384-d vector space and matched against the FAISS index to retrieve the `Top-K` (default `k = 4`) most relevant chunks with cosine similarity scores.
6. **Context-Grounded Answer Generation & Attribution**
   - Synthesizes a deterministic answer (`gpt-4o-mini`, `temperature = 0.0`) constrained strictly to the retrieved transcript excerpts—explicitly abstaining when a question is out of scope—and pairs the response with clickable timestamps and source chunks.

---

## Technology Stack

- **Core Framework:** React 18, TypeScript 5
- **Build Tooling:** Vite 5 (`@vitejs/plugin-react`)
- **Iconography:** `lucide-react`
- **Styling & Design System:** Custom CSS Design Tokens (`src/styles/tokens.css`) and Glassmorphic UI System (`src/styles/global.css`) with dark color-scheme tokens, `backdrop-filter` glassmorphism, skeleton shimmers, and cursor-tracking hover glow
- **Service & Mock Architecture:** Decoupled async service layer (`src/services/ragService.ts`) + typed data contracts (`src/types/rag.ts`) + preloaded corpus (`src/data/mockVideos.ts`)

---

## Project Structure

```text
├── index.html                          # Entry HTML with dark color-scheme & Inter/JetBrains Mono fonts
├── package.json                        # Dependencies and Vite/TypeScript scripts
├── tsconfig.json                       # Strict TypeScript compiler configuration
├── vite.config.ts                      # Vite bundler configuration
├── README.md                           # Project documentation
└── src/
    ├── main.tsx                        # React 18 root mount
    ├── App.tsx                         # Global workspace state, auth, pointer-glow tracker & routing
    ├── types/
    │   └── rag.ts                      # TypeScript interfaces (VideoRecord, VectorChunk, ChatMessage, DemoUser)
    ├── styles/
    │   ├── tokens.css                  # Dark palette, glass surfaces, typography, radii & motion tokens
    │   └── global.css                  # Base styles, cursor-glow cards, skeletons, scrollbars & responsive shell
    ├── data/
    │   └── mockVideos.ts               # 4 preloaded YouTube demos with transcripts, chunks & studio artifacts
    ├── services/
    │   └── ragService.ts               # Decoupled RAG simulation & backend API replacement boundary
    └── components/
        ├── layout/
        │   ├── Sidebar.tsx             # Navigation, active FAISS index card & user profile/auth widget
        │   └── Topbar.tsx              # Header, quick YouTube URL ingest bar & Login/Logout controls
        ├── ui/
        │   ├── AuthModal.tsx           # Simulated Login modal with one-click demo profiles
        │   ├── Badge.tsx               # Semantic status pills
        │   ├── ToastContainer.tsx      # Non-blocking toast notifications
        │   └── VideoPlayerModal.tsx    # Native <dialog> YouTube timestamp preview modal
        └── views/
            ├── OverviewView.tsx        # KPIs, 2-phase architecture & one-click demo showcase
            ├── LibraryView.tsx         # Video cards, search filter, URL validation & demo link pills
            ├── PipelineView.tsx        # Live 7-stage RAG pipeline monitor & algorithm reference
            ├── TranscriptView.tsx      # Raw/cleaned captions & 384-d vector chunk explorer
            ├── ChatView.tsx            # Grounded Q&A chat + Top-K Source Attribution drawer
            └── StudioView.tsx          # Executive summaries, takeaways, FAQs & chapter breakdowns
```

### Quick Start

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

---

## Limitations & Advantages

### Current Limitations
- **Simulated Backend:** Video ingestion, FAISS vector search, and LLM generation are simulated client-side using hardcoded mock data (`src/data/mockVideos.ts`) rather than live YouTube/OpenAI network calls.
- **No Persistent Storage:** Custom ingested URLs, chat history, and mock authentication sessions live in React state and reset on page reload.
- **Caption-Based Scope:** Mirrors the underlying RAG design, which relies on public YouTube captions (no local audio ASR/Whisper or multimodal video frame OCR).

### Architectural Advantages
- **Clean Backend Integration Boundary:** All data fetching and RAG operations are isolated in `src/services/ragService.ts`, allowing a real FastAPI + LangChain + FAISS backend to be plugged in without modifying UI components.
- **Zero-GPU Portability Alignment:** Designed around CPU-friendly `all-MiniLM-L6-v2` embeddings and `faiss-cpu` indexing with `500/80` chunking and `temperature=0` context-only guardrails.
- **High-Trust UX:** Every generated answer is paired with similarity scores, source excerpts, and clickable timestamps for instant factual verification.

---

## Author

- **Gedela Akhil Kumar** (`324232915014`)
- **Guided by:** Mr. G. Ramesh Naidu, M.Tech (Ph.D), Associate Professor
- **Department:** Department of Computer Science and Engineering, Sanketika Vidya Parishad Engineering College (Affiliated to Andhra University)
- **Project:** *Design and Implementation of a Retrieval-Augmented Generation (RAG) System for YouTube Video Question Answering*
