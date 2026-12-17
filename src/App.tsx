import React, { useState, useCallback, useEffect } from 'react';
import { PRELOADED_VIDEOS } from './data/mockVideos';
import {
  buildCustomVideoRecord,
  createInitialPipelineStages,
  queryVideoRag,
  simulateRagPipeline,
} from './services/ragService';
import {
  ChatMessage,
  DemoUser,
  PipelineStage,
  ToastNotification,
  VideoRecord,
  WorkspaceView,
} from './types/rag';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { ToastContainer } from './components/ui/ToastContainer';
import { VideoPlayerModal } from './components/ui/VideoPlayerModal';
import { AuthModal, DEMO_USERS } from './components/ui/AuthModal';
import { OverviewView } from './components/views/OverviewView';
import { LibraryView } from './components/views/LibraryView';
import { PipelineView } from './components/views/PipelineView';
import { TranscriptView } from './components/views/TranscriptView';
import { ChatView } from './components/views/ChatView';
import { StudioView } from './components/views/StudioView';

function createCompletedDefaultStages(video: VideoRecord): PipelineStage[] {
  return createInitialPipelineStages().map((stage) => ({
    ...stage,
    state: 'completed',
    durationMs: 320,
    metric:
      stage.id === 'ingestion'
        ? `ID: ${video.youtubeId}`
        : stage.id === 'chunking'
        ? `${video.stats.chunkCount} chunks (500/80)`
        : stage.id === 'vectorstore'
        ? `${video.stats.indexSizeKb} KB`
        : 'Ready',
  }));
}

export const App: React.FC = () => {
  const [videos, setVideos] = useState<VideoRecord[]>(PRELOADED_VIDEOS);
  const [activeVideoId, setActiveVideoId] = useState<string>(PRELOADED_VIDEOS[0].id);
  const [activeView, setActiveView] = useState<WorkspaceView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>(() =>
    createCompletedDefaultStages(PRELOADED_VIDEOS[0])
  );
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);

  const [chatByVideo, setChatByVideo] = useState<Record<string, ChatMessage[]>>({});
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [playerTarget, setPlayerTarget] = useState<{
    video: VideoRecord;
    startSec: number;
  } | null>(null);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(DEMO_USERS[0]);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Subtle cursor-tracking glow for all glass cards & panels
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        '.glass-card, .glass-panel'
      ) as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--glow-x', `${e.clientX - rect.left}px`);
      target.style.setProperty('--glow-y', `${e.clientY - rect.top}px`);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const activeVideo = videos.find((v) => v.id === activeVideoId) ?? null;

  const pushToast = useCallback(
    (type: ToastNotification['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const runPipelineForVideo = useCallback(
    async (target: VideoRecord) => {
      if (isPipelineRunning) return;
      setIsPipelineRunning(true);
      setActiveView('pipeline');
      pushToast('info', 'RAG Pipeline Started', `Indexing ${target.youtubeId} into FAISS...`);

      try {
        await simulateRagPipeline(target, (updated) => {
          setPipelineStages(updated);
        });
        pushToast(
          'success',
          'FAISS Vector Index Ready',
          `${target.stats.chunkCount} chunks embedded (384-d) and persisted.`
        );
      } finally {
        setIsPipelineRunning(false);
      }
    },
    [isPipelineRunning, pushToast]
  );

  const handleSelectVideo = useCallback(
    (video: VideoRecord, runPipeline = false) => {
      setActiveVideoId(video.id);
      if (runPipeline) {
        runPipelineForVideo(video);
      } else {
        setPipelineStages(createCompletedDefaultStages(video));
        pushToast('info', 'Active Video Switched', video.title);
      }
    },
    [pushToast, runPipelineForVideo]
  );

  const handleIngestUrl = useCallback(
    (url: string) => {
      try {
        const newVideo = buildCustomVideoRecord(url);
        const existing = videos.find((v) => v.youtubeId === newVideo.youtubeId);
        if (existing) {
          setActiveVideoId(existing.id);
          runPipelineForVideo(existing);
          return;
        }
        setVideos((prev) => [newVideo, ...prev]);
        setActiveVideoId(newVideo.id);
        runPipelineForVideo(newVideo);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid YouTube URL.';
        pushToast('error', 'URL Validation Failed', msg);
        throw err;
      }
    },
    [videos, pushToast, runPipelineForVideo]
  );

  const handleAddMessages = useCallback(
    (newMsgs: ChatMessage[]) => {
      if (!activeVideo) return;
      setChatByVideo((prev) => ({
        ...prev,
        [activeVideo.id]: [...(prev[activeVideo.id] ?? []), ...newMsgs],
      }));
    },
    [activeVideo]
  );

  const handleClearChat = useCallback(() => {
    if (!activeVideo) return;
    setChatByVideo((prev) => ({ ...prev, [activeVideo.id]: [] }));
    pushToast('info', 'Conversation Cleared', 'Started a fresh RAG Q&A session.');
  }, [activeVideo, pushToast]);

  const handleJumpToTimestamp = useCallback((video: VideoRecord, startSec: number) => {
    setPlayerTarget({ video, startSec });
  }, []);

  const handleLogin = useCallback(
    (user: DemoUser) => {
      setCurrentUser(user);
      pushToast('success', 'Signed In', `Welcome back, ${user.name}.`);
    },
    [pushToast]
  );

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    pushToast('info', 'Signed Out', 'You are now viewing in guest demo mode.');
  }, [pushToast]);

  const handleLaunchDemoShowcase = useCallback(
    async (video: VideoRecord) => {
      setActiveVideoId(video.id);
      setPipelineStages(createCompletedDefaultStages(video));
      setActiveView('chat');

      const existingChat = chatByVideo[video.id];
      if (!existingChat || existingChat.length === 0) {
        const demoQ = video.suggestedQuestions[0];
        const userMsg: ChatMessage = {
          id: `demo-u-${Date.now()}`,
          role: 'user',
          content: demoQ,
          createdAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setChatByVideo((prev) => ({ ...prev, [video.id]: [userMsg] }));
        const assistantMsg = await queryVideoRag(video, demoQ, 4);
        setChatByVideo((prev) => ({
          ...prev,
          [video.id]: [userMsg, assistantMsg],
        }));
      }

      pushToast(
        'success',
        'Offline Demo Loaded',
        `Transcript, ${video.stats.chunkCount} chunks, Q&A & Studio ready.`
      );
    },
    [chatByVideo, pushToast]
  );

  return (
    <>
      <div className="app-ambient-bg" aria-hidden="true" />

      <div className="app-shell">
        <Sidebar
          activeView={activeView}
          onSelectView={setActiveView}
          activeVideo={activeVideo}
          isPipelineRunning={isPipelineRunning}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          currentUser={currentUser}
          onOpenLogin={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
        />

        <div className="app-main">
          <Topbar
            activeView={activeView}
            activeVideo={activeVideo}
            isPipelineRunning={isPipelineRunning}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onIngestUrl={handleIngestUrl}
            onNavigate={setActiveView}
            currentUser={currentUser}
            onOpenLogin={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
          />

          <main className="app-content">
            {activeView === 'overview' && (
              <OverviewView
                videos={videos}
                activeVideo={activeVideo}
                onSelectVideo={handleSelectVideo}
                onLaunchDemoShowcase={handleLaunchDemoShowcase}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'library' && (
              <LibraryView
                videos={videos}
                activeVideo={activeVideo}
                isPipelineRunning={isPipelineRunning}
                onSelectVideo={handleSelectVideo}
                onIngestUrl={handleIngestUrl}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'pipeline' && (
              <PipelineView
                activeVideo={activeVideo}
                stages={pipelineStages}
                isRunning={isPipelineRunning}
                onRerunPipeline={() => activeVideo && runPipelineForVideo(activeVideo)}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'transcript' && (
              <TranscriptView
                activeVideo={activeVideo}
                onJumpToTimestamp={handleJumpToTimestamp}
              />
            )}

            {activeView === 'chat' && (
              <ChatView
                activeVideo={activeVideo}
                messages={activeVideo ? chatByVideo[activeVideo.id] ?? [] : []}
                onAddMessages={handleAddMessages}
                onClearChat={handleClearChat}
                onJumpToTimestamp={handleJumpToTimestamp}
              />
            )}

            {activeView === 'studio' && (
              <StudioView
                activeVideo={activeVideo}
                onJumpToTimestamp={handleJumpToTimestamp}
                onNotify={(title, msg) => pushToast('success', title, msg)}
              />
            )}
          </main>
        </div>
      </div>

      <VideoPlayerModal
        video={playerTarget?.video ?? null}
        seekSec={playerTarget?.startSec ?? null}
        onClose={() => setPlayerTarget(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
};

export default App;
