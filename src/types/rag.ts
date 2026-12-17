export type WorkspaceView =
  | 'overview'
  | 'library'
  | 'pipeline'
  | 'transcript'
  | 'chat'
  | 'studio';

export type VideoStatus = 'indexed' | 'processing' | 'queued' | 'error';

export type PipelineStageId =
  | 'ingestion'
  | 'transcript'
  | 'chunking'
  | 'embedding'
  | 'vectorstore'
  | 'retrieval'
  | 'generation';

export type StageState = 'pending' | 'running' | 'completed' | 'error';

export interface PipelineStage {
  id: PipelineStageId;
  label: string;
  module: string;
  description: string;
  state: StageState;
  durationMs?: number;
  metric?: string;
}

export interface TranscriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  timestamp: string;
  text: string;
  cleanedText: string;
  speaker?: string;
}

export interface VectorChunk {
  id: string;
  index: number;
  startChar: number;
  endChar: number;
  startSec: number;
  endSec: number;
  timestamp: string;
  text: string;
  tokenCount: number;
  embeddingPreview: number[];
  norm: number;
}

export interface VideoChapter {
  id: string;
  title: string;
  timestamp: string;
  startSec: number;
  summary: string;
  keyConcepts: string[];
}

export interface VideoFAQ {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  startSec: number;
  confidence: number;
}

export interface StudioArtifacts {
  summary: {
    tldr: string;
    detailed: string;
    audience: string;
    readingTime: string;
  };
  takeaways: string[];
  faqs: VideoFAQ[];
  chapters: VideoChapter[];
}

export interface VideoRecord {
  id: string;
  youtubeId: string;
  url: string;
  title: string;
  channel: string;
  duration: string;
  durationSec: number;
  publishedAt: string;
  category: string;
  thumbnailGradient: string;
  accentColor: string;
  status: VideoStatus;
  errorMessage?: string;
  stats: {
    transcriptWords: number;
    chunkCount: number;
    chunkSize: number;
    chunkOverlap: number;
    embeddingModel: string;
    embeddingDim: number;
    vectorStore: string;
    indexSizeKb: number;
    accuracyScore: string;
    hallucinationRate: string;
  };
  transcript: TranscriptSegment[];
  chunks: VectorChunk[];
  suggestedQuestions: string[];
  studio: StudioArtifacts;
}

export interface RetrievedSource {
  chunkId: string;
  chunkIndex: number;
  timestamp: string;
  startSec: number;
  similarityScore: number;
  text: string;
  highlightTerms: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  latencyMs?: number;
  model?: string;
  grounded?: boolean;
  abstained?: boolean;
  sources?: RetrievedSource[];
}

export type StudioToolType = 'summary' | 'takeaways' | 'faqs' | 'chapters';

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  avatarGradient: string;
}
