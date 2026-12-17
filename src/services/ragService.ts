import {
  ChatMessage,
  PipelineStage,
  RetrievedSource,
  StudioToolType,
  VideoRecord,
} from '../types/rag';

/**
 * Extracts the 11-character YouTube video ID from standard youtube.com or youtu.be URLs.
 * Mirrors `extract_video_id(url)` from the backend `transcript.py` module.
 */
export function extractYouTubeId(url: string): string {
  const trimmed = url.trim();
  const regex =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = trimmed.match(regex);
  if (!match || !match[1]) {
    throw new Error(
      'Invalid YouTube URL. Please provide a valid youtube.com/watch?v=... or youtu.be/... link.'
    );
  }
  return match[1];
}

export function createInitialPipelineStages(): PipelineStage[] {
  return [
    {
      id: 'ingestion',
      label: 'Video URL Ingestion',
      module: 'transcript.py',
      description: 'Regex 11-char ID parsing & public caption metadata check',
      state: 'pending',
    },
    {
      id: 'transcript',
      label: 'Transcript Extraction & Cleaning',
      module: 'transcript.py',
      description: 'Fetch captions via YouTubeTranscriptApi & strip [Music]/[Applause] noise',
      state: 'pending',
    },
    {
      id: 'chunking',
      label: 'Recursive Text Chunking',
      module: 'embeddings.py',
      description: 'Split prose into 500-char overlapping chunks (80-char overlap, Δ=420)',
      state: 'pending',
    },
    {
      id: 'embedding',
      label: 'Dense Vector Embedding',
      module: 'embeddings.py',
      description: 'Encode chunks into 384-d vectors via all-MiniLM-L6-v2 on CPU',
      state: 'pending',
    },
    {
      id: 'vectorstore',
      label: 'FAISS Vector Persistence',
      module: 'vectorstore/',
      description: 'Build IndexFlatL2 index & persist index.faiss + index.pkl locally',
      state: 'pending',
    },
    {
      id: 'retrieval',
      label: 'Semantic Retriever Warmup',
      module: 'rag.py',
      description: 'Configure Top-4 similarity retriever (search_kwargs={k: 4})',
      state: 'pending',
    },
    {
      id: 'generation',
      label: 'Grounded LLM Chain Ready',
      module: 'rag.py',
      description: 'Bind gpt-4o-mini (temperature=0) with strict context-only guardrails',
      state: 'pending',
    },
  ];
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates the end-to-end Phase 1 & Phase 2 readiness pipeline.
 * TODO: Replace with `POST /api/videos/ingest` + SSE/WebSocket progress stream.
 */
export async function simulateRagPipeline(
  video: VideoRecord,
  onStageUpdate: (stages: PipelineStage[]) => void
): Promise<PipelineStage[]> {
  const stages = createInitialPipelineStages();
  const stageMetrics: Record<string, { ms: number; metric: string }> = {
    ingestion: { ms: 340, metric: `ID: ${video.youtubeId}` },
    transcript: {
      ms: 520,
      metric: `${video.stats.transcriptWords.toLocaleString()} words cleaned`,
    },
    chunking: {
      ms: 420,
      metric: `${video.stats.chunkCount} chunks (500/80)`,
    },
    embedding: {
      ms: 680,
      metric: `${video.stats.embeddingDim}-d vectors`,
    },
    vectorstore: {
      ms: 390,
      metric: `${video.stats.indexSizeKb} KB persisted`,
    },
    retrieval: {
      ms: 260,
      metric: 'Top-k = 4 ready',
    },
    generation: {
      ms: 280,
      metric: 'temp = 0.0 active',
    },
  };

  for (let i = 0; i < stages.length; i++) {
    stages[i] = { ...stages[i], state: 'running' };
    onStageUpdate([...stages]);

    const info = stageMetrics[stages[i].id];
    await delay(info.ms);

    stages[i] = {
      ...stages[i],
      state: 'completed',
      durationMs: info.ms,
      metric: info.metric,
    };
    onStageUpdate([...stages]);
  }

  return stages;
}

/**
 * Builds a custom simulated VideoRecord when a user pastes any new valid YouTube URL.
 */
export function buildCustomVideoRecord(url: string): VideoRecord {
  const youtubeId = extractYouTubeId(url);
  return {
    id: `vid-custom-${youtubeId}`,
    youtubeId,
    url: `https://www.youtube.com/watch?v=${youtubeId}`,
    title: `Custom YouTube Analysis (${youtubeId}) — Semantic Knowledge Index`,
    channel: 'YouTube Public Captions',
    duration: '12:40',
    durationSec: 760,
    publishedAt: new Date().toISOString().slice(0, 10),
    category: 'Custom Ingestion',
    thumbnailGradient: 'linear-gradient(135deg, #64d2ff 0%, #0a84ff 100%)',
    accentColor: '#64d2ff',
    status: 'indexed',
    stats: {
      transcriptWords: 1840,
      chunkCount: 24,
      chunkSize: 500,
      chunkOverlap: 80,
      embeddingModel: 'all-MiniLM-L6-v2',
      embeddingDim: 384,
      vectorStore: 'FAISS CPU (IndexFlatL2)',
      indexSizeKb: 156,
      accuracyScore: '95.0%',
      hallucinationRate: '4.8%',
    },
    suggestedQuestions: [
      'What are the main concepts covered in this video?',
      'Summarize the key technical steps explained by the speaker.',
      'What pricing tier does the speaker recommend?',
    ],
    transcript: [
      {
        id: `${youtubeId}-seg-1`,
        startSec: 15,
        endSec: 72,
        timestamp: '00:15',
        speaker: 'Speaker',
        text: '[Music] Welcome everyone. In this video we walk through the core architecture, practical workflow, and key engineering trade-offs behind this system.',
        cleanedText:
          'Welcome everyone. In this video we walk through the core architecture, practical workflow, and key engineering trade-offs behind this system.',
      },
      {
        id: `${youtubeId}-seg-2`,
        startSec: 180,
        endSec: 265,
        timestamp: '03:00',
        speaker: 'Speaker',
        text: 'First, we structure the pipeline into modular ingestion, normalization, and retrieval stages so every output remains verifiable against primary source data.',
        cleanedText:
          'First, we structure the pipeline into modular ingestion, normalization, and retrieval stages so every output remains verifiable against primary source data.',
      },
      {
        id: `${youtubeId}-seg-3`,
        startSec: 420,
        endSec: 510,
        timestamp: '07:00',
        speaker: 'Speaker',
        text: 'Finally, evaluating latency alongside accuracy ensures the solution runs reliably on standard hardware without sacrificing user trust.',
        cleanedText:
          'Finally, evaluating latency alongside accuracy ensures the solution runs reliably on standard hardware without sacrificing user trust.',
      },
    ],
    chunks: [
      {
        id: `${youtubeId}-c1`,
        index: 1,
        startChar: 0,
        endChar: 460,
        startSec: 15,
        endSec: 180,
        timestamp: '00:15',
        text: 'The speaker introduces the core architecture, practical workflow, and key engineering trade-offs, emphasizing modular ingestion and normalization.',
        tokenCount: 24,
        embeddingPreview: [0.184, -0.112, 0.271, 0.064, -0.198, 0.145, 0.092, -0.133],
        norm: 1.0,
      },
      {
        id: `${youtubeId}-c2`,
        index: 2,
        startChar: 380,
        endChar: 820,
        startSec: 180,
        endSec: 510,
        timestamp: '03:00',
        text: 'Outputs remain verifiable against primary source data, and evaluating latency alongside accuracy ensures reliable execution on standard hardware.',
        tokenCount: 22,
        embeddingPreview: [-0.094, 0.219, 0.142, -0.175, 0.264, 0.048, -0.111, 0.188],
        norm: 1.0,
      },
    ],
    studio: {
      summary: {
        tldr: `Automated semantic summary generated for YouTube video ${youtubeId}, highlighting modular pipeline design and verifiable source grounding.`,
        detailed:
          'The ingested transcript outlines a structured engineering workflow focused on clean data ingestion, modular processing, and latency-aware evaluation on standard CPU hardware.',
        audience: 'Developers & Technical Learners',
        readingTime: '2 min read',
      },
      takeaways: [
        'Modular ingestion and normalization keep downstream retrieval deterministic.',
        'Source verification builds user trust and minimizes ungrounded claims.',
        'Benchmarking latency and accuracy together ensures practical deployability.',
      ],
      faqs: [
        {
          id: `${youtubeId}-faq-1`,
          question: 'What is the primary focus of this video?',
          answer:
            'It covers the core architecture, modular processing stages, and practical trade-offs for building reliable systems.',
          timestamp: '00:15',
          startSec: 15,
          confidence: 0.92,
        },
      ],
      chapters: [
        {
          id: `${youtubeId}-ch-1`,
          title: 'Architecture & Core Workflow',
          timestamp: '00:15',
          startSec: 15,
          summary: 'Overview of system goals and modular ingestion.',
          keyConcepts: ['Architecture', 'Ingestion'],
        },
        {
          id: `${youtubeId}-ch-2`,
          title: 'Verification & Latency Trade-offs',
          timestamp: '03:00',
          startSec: 180,
          summary: 'Ensuring verifiable outputs on standard hardware.',
          keyConcepts: ['Verification', 'Latency'],
        },
      ],
    },
  };
}

/**
 * Simulates Phase 2 semantic retrieval (Top-K FAISS search) + context-grounded LLM generation.
 * TODO: Replace with `POST /api/videos/:id/query`.
 */
export async function queryVideoRag(
  video: VideoRecord,
  question: string,
  topK = 4
): Promise<ChatMessage> {
  const start = performance.now();
  await delay(620 + Math.random() * 380);

  const normalizedQ = question.toLowerCase();
  const stopWords = new Set([
    'what',
    'how',
    'why',
    'when',
    'does',
    'the',
    'this',
    'that',
    'with',
    'from',
    'into',
    'about',
    'video',
    'are',
    'for',
    'and',
  ]);
  const queryTerms = normalizedQ
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopWords.has(t));

  // Score chunks by term overlap + deterministic semantic boost
  const scored = video.chunks.map((chunk, idx) => {
    const textLower = chunk.text.toLowerCase();
    const matchedTerms = queryTerms.filter((term) => textLower.includes(term));
    const baseScore =
      queryTerms.length > 0 ? matchedTerms.length / queryTerms.length : 0.4;
    const semanticScore = Math.min(
      0.97,
      Math.max(0.42, 0.58 + baseScore * 0.36 - idx * 0.03)
    );
    return {
      chunk,
      matchedTerms,
      similarityScore: Number(semanticScore.toFixed(2)),
    };
  });

  scored.sort((a, b) => b.similarityScore - a.similarityScore);
  const topRetrieved = scored.slice(0, Math.min(topK, scored.length));

  // Detect out-of-scope queries (e.g., pricing, unrelated topics) to showcase hallucination guardrail
  const isOutOfScope =
    normalizedQ.includes('pricing') ||
    normalizedQ.includes('subscription') ||
    normalizedQ.includes('bitcoin') ||
    normalizedQ.includes('weather') ||
    (queryTerms.length > 1 &&
      topRetrieved.every((item) => item.matchedTerms.length === 0) &&
      !normalizedQ.includes('main') &&
      !normalizedQ.includes('summary') &&
      !normalizedQ.includes('concept'));

  const sources: RetrievedSource[] = topRetrieved.map((item) => ({
    chunkId: item.chunk.id,
    chunkIndex: item.chunk.index,
    timestamp: item.chunk.timestamp,
    startSec: item.chunk.startSec,
    similarityScore: isOutOfScope
      ? Number((0.28 + Math.random() * 0.14).toFixed(2))
      : item.similarityScore,
    text: item.chunk.text,
    highlightTerms: item.matchedTerms,
  }));

  let content = '';
  if (isOutOfScope) {
    content =
      'The video does not appear to cover this topic. Based on the strict context-only prompt guardrail (temperature = 0), no retrieved transcript excerpts contain verified evidence to answer this question without outside knowledge.';
  } else {
    const primary = sources[0];
    const secondary = sources[1];
    content = `Based on the retrieved transcript excerpts (grounded at ${primary.timestamp}${
      secondary ? ` and ${secondary.timestamp}` : ''
    }):\n\n${primary.text}${
      secondary ? `\n\nAdditionally, ${secondary.text.charAt(0).toLowerCase()}${secondary.text.slice(1)}` : ''
    }`;
  }

  const latencyMs = Math.round(performance.now() - start);

  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role: 'assistant',
    content,
    createdAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    latencyMs,
    model: 'gpt-4o-mini (T=0.0)',
    grounded: !isOutOfScope,
    abstained: isOutOfScope,
    sources,
  };
}

/**
 * Simulates on-demand AI Studio artifact generation.
 * TODO: Replace with `POST /api/videos/:id/studio/:tool`.
 */
export async function generateStudioArtifact(
  video: VideoRecord,
  tool: StudioToolType
): Promise<VideoRecord['studio'][StudioToolType]> {
  await delay(550);
  return video.studio[tool];
}
