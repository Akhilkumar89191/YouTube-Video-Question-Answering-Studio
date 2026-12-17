import React from 'react';
import {
  Play,
  MessageSquareText,
  Sparkles,
  ShieldCheck,
  Cpu,
  Layers,
  Zap,
  ArrowRight,
  Clock,
  Database,
} from 'lucide-react';
import { VideoRecord, WorkspaceView } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface OverviewViewProps {
  videos: VideoRecord[];
  activeVideo: VideoRecord | null;
  onSelectVideo: (video: VideoRecord, runPipeline?: boolean) => void;
  onLaunchDemoShowcase: (video: VideoRecord) => void;
  onNavigate: (view: WorkspaceView) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  videos,
  activeVideo,
  onSelectVideo,
  onLaunchDemoShowcase,
  onNavigate,
}) => {
  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hero Active Video Card */}
      {activeVideo && (
        <section
          className="glass-panel"
          style={{
            padding: 24,
            position: 'relative',
            overflow: 'hidden',
            background:
              'linear-gradient(135deg, rgba(16, 21, 34, 0.88) 0%, rgba(12, 14, 22, 0.92) 100%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -80,
              right: -60,
              width: 280,
              height: 280,
              borderRadius: '50%',
              background: activeVideo.thumbnailGradient,
              opacity: 0.14,
              filter: 'blur(55px)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 24,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Badge variant="emerald" pulse>
                  Active Knowledge Base
                </Badge>
                <Badge variant="neutral">{activeVideo.category}</Badge>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(19px, 2.2vw, 24px)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.25,
                  marginBottom: 10,
                }}
              >
                {activeVideo.title}
              </h2>

              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 18 }}>
                {activeVideo.studio.summary.tldr}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  onClick={() => onLaunchDemoShowcase(activeVideo)}
                  className="btn btn-primary"
                >
                  <MessageSquareText size={15} />
                  Launch Live Q&A Demo
                </button>
                <button
                  onClick={() => onSelectVideo(activeVideo, true)}
                  className="btn btn-secondary"
                >
                  <Play size={14} />
                  Simulate Full Pipeline
                </button>
                <button
                  onClick={() => onNavigate('studio')}
                  className="btn btn-secondary"
                >
                  <Sparkles size={14} color="var(--accent-purple)" />
                  AI Generation Studio
                </button>
              </div>
            </div>

            {/* Active Video Visual Preview Card */}
            <div
              className="glass-card"
              style={{
                padding: 16,
                background: 'rgba(8, 10, 15, 0.68)',
              }}
            >
              <div
                style={{
                  height: 136,
                  borderRadius: 'var(--radius-sm)',
                  background: activeVideo.thumbnailGradient,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 14,
                  marginBottom: 14,
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: 'rgba(0,0,0,0.45)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    yt:{activeVideo.youtubeId}
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: 'rgba(0,0,0,0.45)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Clock size={11} /> {activeVideo.duration}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#fff' }}>
                  {activeVideo.channel}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  textAlign: 'center',
                }}
              >
                <div style={{ padding: '6px 4px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
                  <div className="font-mono" style={{ fontSize: 14, fontWeight: 600 }}>
                    {activeVideo.stats.chunkCount}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Chunks</div>
                </div>
                <div style={{ padding: '6px 4px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
                  <div className="font-mono" style={{ fontSize: 14, fontWeight: 600 }}>
                    {activeVideo.stats.embeddingDim}d
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Vectors</div>
                </div>
                <div style={{ padding: '6px 4px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
                  <div className="font-mono" style={{ fontSize: 14, fontWeight: 600 }}>
                    {activeVideo.stats.indexSizeKb} KB
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>FAISS Index</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* KPI Metrics Row */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        {[
          {
            label: 'Usable Answer Accuracy',
            value: activeVideo?.stats.accuracyScore ?? '95.2%',
            detail: 'Evaluated across 42 grounded queries',
            icon: <Zap size={17} color="#30d158" />,
            badge: 'Empirical',
            badgeVariant: 'emerald' as const,
          },
          {
            label: 'Hallucination Rate',
            value: activeVideo?.stats.hallucinationRate ?? '4.8%',
            detail: '>3× reduction via context-only guardrails',
            icon: <ShieldCheck size={17} color="#0a84ff" />,
            badge: 'T = 0.0',
            badgeVariant: 'blue' as const,
          },
          {
            label: 'Chunking Strategy',
            value: '500 / 80',
            detail: 'Chars / overlap (420-char stride · 90% Top-4)',
            icon: <Layers size={17} color="#bf5af2" />,
            badge: 'Optimal',
            badgeVariant: 'purple' as const,
          },
          {
            label: 'Zero-GPU Portability',
            value: '100% CPU',
            detail: 'all-MiniLM-L6-v2 + faiss-cpu local store',
            icon: <Cpu size={17} color="#ff9f0a" />,
            badge: 'Sub-second',
            badgeVariant: 'amber' as const,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card" style={{ padding: 18 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {kpi.icon}
              </div>
              <Badge variant={kpi.badgeVariant}>{kpi.badge}</Badge>
            </div>
            <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>{kpi.label}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
              {kpi.detail}
            </div>
          </div>
        ))}
      </section>

      {/* Two-Phase RAG Architecture Summary + Preloaded Demos */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        <div className="glass-card" style={{ padding: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Database size={16} color="var(--accent-blue)" />
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Two-Phase RAG Architecture</h3>
            </div>
            <button
              onClick={() => onNavigate('pipeline')}
              className="btn btn-ghost"
              style={{ padding: '4px 8px', fontSize: 12 }}
            >
              Inspect Pipeline <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 13,
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(10, 132, 255, 0.07)',
                border: '1px solid rgba(10, 132, 255, 0.2)',
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#66b3ff', marginBottom: 4 }}>
                Phase 1 · One-Time Video Indexing
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Extracts public captions, strips <code className="font-mono">[Music]</code> noise,
                splits into 500/80 overlapping chunks, embeds with{' '}
                <code className="font-mono">all-MiniLM-L6-v2</code>, and persists to FAISS.
              </p>
            </div>

            <div
              style={{
                padding: 13,
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(191, 90, 242, 0.07)',
                border: '1px solid rgba(191, 90, 242, 0.2)',
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#d88aff', marginBottom: 4 }}>
                Phase 2 · Repeatable Query Execution
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Embeds user questions into the same 384-d space, retrieves Top-4 FAISS chunks, and
                prompts <code className="font-mono">gpt-4o-mini</code> at{' '}
                <code className="font-mono">temperature=0</code> with context-only guardrails.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Preloaded Demo Corpus</h3>
            <button
              onClick={() => onNavigate('library')}
              className="btn btn-ghost"
              style={{ padding: '4px 8px', fontSize: 12 }}
            >
              View All ({videos.length}) <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {videos.map((v) => {
              const isSelected = activeVideo?.id === v.id;
              return (
                <div
                  key={v.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: isSelected
                      ? 'rgba(10, 132, 255, 0.12)'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected
                      ? '1px solid rgba(10, 132, 255, 0.35)'
                      : '1px solid var(--border-subtle)',
                    transition: 'all var(--duration-fast) ease',
                  }}
                >
                  <button
                    onClick={() => onSelectVideo(v, false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 11,
                      minWidth: 0,
                      flex: 1,
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 8,
                        background: v.thumbnailGradient,
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Play size={14} color="#fff" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {v.title}
                      </div>
                      <div className="font-mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                        youtu.be/{v.youtubeId} · {v.duration}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => onLaunchDemoShowcase(v)}
                    className="btn btn-secondary"
                    style={{ padding: '5px 10px', fontSize: 11.5, flexShrink: 0 }}
                    title="Load pre-populated offline Q&A, chunks & summary"
                  >
                    Load Demo
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
