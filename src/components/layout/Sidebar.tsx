import React from 'react';
import {
  LayoutDashboard,
  Library,
  Activity,
  FileText,
  MessageSquareText,
  Sparkles,
  Youtube,
  Cpu,
  X,
  LogIn,
  LogOut,
} from 'lucide-react';
import { DemoUser, VideoRecord, WorkspaceView } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  activeVideo: VideoRecord | null;
  isPipelineRunning: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  currentUser: DemoUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'library', label: 'Video Library', icon: <Library size={17} /> },
  { id: 'pipeline', label: 'Pipeline Monitor', icon: <Activity size={17} /> },
  { id: 'transcript', label: 'Transcript Explorer', icon: <FileText size={17} /> },
  { id: 'chat', label: 'RAG Q&A Chat', icon: <MessageSquareText size={17} /> },
  { id: 'studio', label: 'AI Generation Studio', icon: <Sparkles size={17} /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  activeVideo,
  isPipelineRunning,
  mobileOpen,
  onCloseMobile,
  currentUser,
  onOpenLogin,
  onLogout,
}) => {
  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 38,
          }}
        />
      )}

      <aside
        className={`sidebar-root ${mobileOpen ? 'sidebar-open' : ''}`}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: 'var(--sidebar-width)',
          background: 'rgba(10, 12, 18, 0.86)',
          backdropFilter: 'blur(26px) saturate(160%)',
          WebkitBackdropFilter: 'blur(26px) saturate(160%)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 14px',
          zIndex: 40,
          transition: 'transform var(--duration-normal) var(--ease-apple)',
        }}
      >
        {/* Brand */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px 8px 18px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'var(--gradient-brand)',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 4px 16px rgba(10, 132, 255, 0.35)',
              }}
            >
              <Youtube size={18} color="#fff" />
            </div>
            <div>
              <div
                style={{
                  fontSize: 14.5,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                }}
              >
                TubeMind <span className="text-gradient">RAG</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                YouTube Knowledge Studio
              </div>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="mobile-only-btn btn-ghost"
            style={{ padding: 6, borderRadius: 8 }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Primary Navigation"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            marginTop: 16,
            flex: 1,
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              padding: '0 10px 6px',
            }}
          >
            Workspace
          </div>

          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive
                    ? 'linear-gradient(90deg, rgba(10, 132, 255, 0.16), rgba(94, 92, 230, 0.08))'
                    : 'transparent',
                  border: isActive
                    ? '1px solid rgba(10, 132, 255, 0.3)'
                    : '1px solid transparent',
                  transition: 'all var(--duration-fast) ease',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      color: isActive ? 'var(--accent-blue)' : 'var(--text-tertiary)',
                      display: 'inline-flex',
                    }}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </span>

                {item.id === 'pipeline' && isPipelineRunning && (
                  <Badge variant="blue" pulse>
                    Live
                  </Badge>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Video Context Card */}
        <div
          className="glass-card"
          style={{
            padding: '12px',
            marginTop: 12,
            background: 'rgba(255, 255, 255, 0.025)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'var(--text-tertiary)',
              }}
            >
              Active Index
            </span>
            <Badge variant={isPipelineRunning ? 'amber' : 'emerald'} pulse={isPipelineRunning}>
              {isPipelineRunning ? 'Indexing' : 'FAISS Ready'}
            </Badge>
          </div>

          {activeVideo ? (
            <>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  lineHeight: 1.35,
                }}
              >
                {activeVideo.title}
              </div>
              <div
                className="font-mono"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  color: 'var(--text-tertiary)',
                  marginTop: 8,
                }}
              >
                <Cpu size={12} color="var(--accent-blue)" />
                <span>{activeVideo.stats.chunkCount} chunks · 384-d</span>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              No video selected
            </div>
          )}
        </div>

        {/* User Profile / Mock Auth Card */}
        <div
          className="glass-card"
          style={{
            padding: '10px 12px',
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: 'rgba(255, 255, 255, 0.025)',
          }}
        >
          {currentUser ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: currentUser.avatarGradient,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#fff',
                    flexShrink: 0,
                  }}
                >
                  {currentUser.initials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {currentUser.name}
                  </div>
                  <div
                    style={{
                      fontSize: 10.5,
                      color: 'var(--text-tertiary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {currentUser.role}
                  </div>
                </div>
              </div>
              <button
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="btn btn-ghost"
                style={{ padding: 6, flexShrink: 0 }}
              >
                <LogOut size={14} color="var(--text-secondary)" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenLogin}
              className="btn btn-primary"
              style={{ width: '100%', padding: '8px 12px', fontSize: 12.5 }}
            >
              <LogIn size={14} />
              Sign In (Demo)
            </button>
          )}
        </div>
      </aside>

      <style>{`
        .mobile-only-btn {
          display: none;
        }
        @media (max-width: 1024px) {
          .sidebar-root {
            transform: translateX(-100%);
          }
          .sidebar-root.sidebar-open {
            transform: translateX(0);
          }
          .mobile-only-btn {
            display: inline-flex;
          }
        }
      `}</style>
    </>
  );
};
