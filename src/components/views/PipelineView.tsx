import React from 'react';
import {
  CheckCircle2,
  Loader2,
  Circle,
  Play,
  Terminal,
  MessageSquareText,
} from 'lucide-react';
import { PipelineStage, VideoRecord, WorkspaceView } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface PipelineViewProps {
  activeVideo: VideoRecord | null;
  stages: PipelineStage[];
  isRunning: boolean;
  onRerunPipeline: () => void;
  onNavigate: (view: WorkspaceView) => void;
}

export const PipelineView: React.FC<PipelineViewProps> = ({
  activeVideo,
  stages,
  isRunning,
  onRerunPipeline,
  onNavigate,
}) => {
  const completedCount = stages.filter((s) => s.state === 'completed').length;
  const progressPct = Math.round((completedCount / stages.length) * 100);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Pipeline Header & Progress */}
      <section className="glass-panel" style={{ padding: 22 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>
                End-to-End RAG Execution Monitor
              </h2>
              <Badge variant={isRunning ? 'blue' : 'emerald'} pulse={isRunning}>
                {isRunning ? 'Running Pipeline' : `${progressPct}% Complete`}
              </Badge>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Target Video:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {activeVideo ? activeVideo.title : 'None selected'}
              </strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onRerunPipeline}
              disabled={isRunning || !activeVideo}
              className="btn btn-primary"
            >
              <Play size={14} />
              {isRunning ? 'Processing...' : 'Run Pipeline Simulation'}
            </button>
            <button
              onClick={() => onNavigate('chat')}
              disabled={isRunning}
              className="btn btn-secondary"
            >
              <MessageSquareText size={14} />
              Ask Questions
            </button>
          </div>
        </div>

        {/* Progress Track */}
        <div
          style={{
            height: 8,
            borderRadius: 'var(--radius-pill)',
            background: 'rgba(255, 255, 255, 0.06)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: 'var(--gradient-brand)',
              borderRadius: 'var(--radius-pill)',
              transition: 'width 320ms var(--ease-apple)',
            }}
          />
        </div>
      </section>

      {/* 7-Stage Pipeline Stepper + Algorithm Reference */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        <section className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 14 }}>
            Pipeline Stages (Phase 1 & Phase 2 Warmup)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stages.map((stage, idx) => {
              const isDone = stage.state === 'completed';
              const isActive = stage.state === 'running';
              return (
                <div
                  key={stage.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: isActive
                      ? 'rgba(10, 132, 255, 0.12)'
                      : isDone
                      ? 'rgba(48, 209, 88, 0.05)'
                      : 'rgba(255, 255, 255, 0.02)',
                    border: isActive
                      ? '1px solid rgba(10, 132, 255, 0.35)'
                      : isDone
                      ? '1px solid rgba(48, 209, 88, 0.2)'
                      : '1px solid var(--border-subtle)',
                    transition: 'all var(--duration-fast) ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                    <div style={{ marginTop: 2 }}>
                      {isDone ? (
                        <CheckCircle2 size={17} color="#30d158" />
                      ) : isActive ? (
                        <Loader2 size={17} color="#0a84ff" className="spin-icon" />
                      ) : (
                        <Circle size={17} color="var(--text-muted)" />
                      )}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                          {idx + 1}. {stage.label}
                        </span>
                        <code
                          className="font-mono"
                          style={{
                            fontSize: 10.5,
                            padding: '1px 6px',
                            borderRadius: 5,
                            background: 'rgba(255,255,255,0.06)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {stage.module}
                        </code>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 3 }}>
                        {stage.description}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    {stage.metric && (
                      <div
                        className="font-mono"
                        style={{ fontSize: 11.5, color: '#66b3ff', fontWeight: 500 }}
                      >
                        {stage.metric}
                      </div>
                    )}
                    {stage.durationMs !== undefined && (
                      <div className="font-mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                        {stage.durationMs}ms
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pseudocode & Config Telemetry */}
        <section className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Terminal size={15} color="var(--accent-purple)" />
            <h3 style={{ fontSize: 14.5, fontWeight: 600 }}>
              Runtime Configuration & Algorithm
            </h3>
          </div>

          <pre
            className="font-mono"
            style={{
              background: 'rgba(6, 7, 10, 0.85)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: 14,
              fontSize: 11.5,
              lineHeight: 1.65,
              color: '#c9d4ea',
              overflowX: 'auto',
              marginBottom: 14,
            }}
          >
{`# Phase 1: One-Time Video Indexing
video_id       <- extract_video_id(youtube_url)
raw_transcript <- YouTubeTranscriptApi.get_transcript(video_id)
clean_text     <- re.sub(r'\\[.*?\\]', '', raw_transcript)
chunks         <- RecursiveCharacterTextSplitter(
                    chunk_size=500, chunk_overlap=80
                  ).split_text(clean_text)
embeddings     <- HuggingFaceEmbeddings("all-MiniLM-L6-v2")
faiss_index    <- FAISS.from_texts(chunks, embeddings)
faiss_index.save_local("vectorstore/")

# Phase 2: Repeatable Query Execution
top_chunks     <- faiss_index.similarity_search(query, k=4)
answer         <- ChatOpenAI(model="gpt-4o-mini", temperature=0)`}
          </pre>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              fontSize: 12,
            }}
          >
            <div style={{ padding: 10, borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <div style={{ color: 'var(--text-tertiary)' }}>Chunk Stride (Δ)</div>
              <div className="font-mono" style={{ fontWeight: 600, marginTop: 2 }}>
                500 - 80 = 420 chars
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
              <div style={{ color: 'var(--text-tertiary)' }}>Retriever Depth</div>
              <div className="font-mono" style={{ fontWeight: 600, marginTop: 2 }}>
                Top-4 Cosine / L2
              </div>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};
