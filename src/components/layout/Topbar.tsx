import React, { useState } from 'react';
import { Menu, Play, Sparkles, Link2, CheckCircle2, LogIn, LogOut } from 'lucide-react';
import { DemoUser, VideoRecord, WorkspaceView } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface TopbarProps {
  activeView: WorkspaceView;
  activeVideo: VideoRecord | null;
  isPipelineRunning: boolean;
  onOpenMobileMenu: () => void;
  onIngestUrl: (url: string) => void;
  onNavigate: (view: WorkspaceView) => void;
  currentUser: DemoUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

const VIEW_TITLES: Record<WorkspaceView, { title: string; subtitle: string }> = {
  overview: {
    title: 'RAG Workspace Overview',
    subtitle: 'End-to-end YouTube knowledge extraction, FAISS indexing & grounded Q&A',
  },
  library: {
    title: 'YouTube Video Library',
    subtitle: 'Select a preloaded demo or ingest any public captioned YouTube URL',
  },
  pipeline: {
    title: 'RAG Pipeline Monitor',
    subtitle: 'Live 7-stage ingestion, 500/80 chunking, embedding & FAISS index telemetry',
  },
  transcript: {
    title: 'Transcript & Chunk Explorer',
    subtitle: 'Inspect cleaned captions, timestamps, and 384-d semantic vector chunks',
  },
  chat: {
    title: 'Grounded RAG Q&A Chat',
    subtitle: 'Ask natural-language questions with Top-4 FAISS retrieval & source attribution',
  },
  studio: {
    title: 'AI Generation Studio',
    subtitle: 'Synthesize executive summaries, takeaways, FAQs & chapter breakdowns',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeView,
  activeVideo,
  isPipelineRunning,
  onOpenMobileMenu,
  onIngestUrl,
  onNavigate,
  currentUser,
  onOpenLogin,
  onLogout,
}) => {
  const [urlInput, setUrlInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    onIngestUrl(urlInput.trim());
    setUrlInput('');
  };

  const meta = VIEW_TITLES[activeView];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        minHeight: 'var(--topbar-height)',
        background: 'rgba(8, 10, 15, 0.72)',
        backdropFilter: 'blur(20px) saturate(160%)',
        WebkitBackdropFilter: 'blur(20px) saturate(160%)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '10px 24px',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mobile-menu-trigger btn-secondary"
          style={{ padding: 8 }}
        >
          <Menu size={17} />
        </button>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1
              style={{
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              {meta.title}
            </h1>
            {activeVideo && (
              <Badge variant="blue" className="hide-sm">
                <CheckCircle2 size={11} />
                {activeVideo.stats.embeddingModel}
              </Badge>
            )}
          </div>
          <p
            className="hide-sm"
            style={{
              fontSize: 12,
              color: 'var(--text-tertiary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Quick YouTube URL Ingest Bar */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flex: '1 1 320px',
          maxWidth: 460,
        }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <Link2
            size={14}
            color="var(--text-tertiary)"
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="input-field"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste YouTube URL (e.g. youtu.be/T-D1OfcDW1M)..."
            aria-label="YouTube video URL"
            style={{ paddingLeft: 32, paddingTop: 8, paddingBottom: 8, fontSize: 12.5 }}
          />
        </div>
        <button
          type="submit"
          disabled={isPipelineRunning || !urlInput.trim()}
          className="btn btn-primary"
          style={{ padding: '8px 13px', fontSize: 12.5 }}
        >
          <Play size={13} />
          Ingest
        </button>
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="btn btn-secondary hide-sm"
          style={{ padding: '8px 12px', fontSize: 12.5 }}
          title="Open RAG Q&A Chat"
        >
          <Sparkles size={13} color="var(--accent-purple)" />
          Ask AI
        </button>

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              className="hide-sm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '4px 10px 4px 5px',
                borderRadius: 'var(--radius-pill)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                fontSize: 12,
              }}
              title={`${currentUser.name} (${currentUser.email})`}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: currentUser.avatarGradient,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#fff',
                }}
              >
                {currentUser.initials}
              </span>
              <span style={{ fontWeight: 500, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser.name.split(' ')[0]}
              </span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="btn btn-secondary"
              style={{ padding: '7px 10px', fontSize: 12 }}
              title="Log out of demo session"
            >
              <LogOut size={13} />
              <span className="hide-sm">Logout</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            className="btn btn-secondary"
            style={{ padding: '7px 12px', fontSize: 12.5 }}
          >
            <LogIn size={13} color="var(--accent-blue)" />
            Login
          </button>
        )}
      </form>

      <style>{`
        .mobile-menu-trigger {
          display: none;
        }
        @media (max-width: 1024px) {
          .mobile-menu-trigger {
            display: inline-flex;
          }
        }
        @media (max-width: 640px) {
          .hide-sm {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
