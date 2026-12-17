import React, { useState } from 'react';
import {
  Play,
  MessageSquareText,
  Clock,
  Layers,
  Link2,
  AlertCircle,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { VideoRecord, WorkspaceView } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface LibraryViewProps {
  videos: VideoRecord[];
  activeVideo: VideoRecord | null;
  isPipelineRunning: boolean;
  onSelectVideo: (video: VideoRecord, runPipeline?: boolean) => void;
  onIngestUrl: (url: string) => void;
  onNavigate: (view: WorkspaceView) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  videos,
  activeVideo,
  isPipelineRunning,
  onSelectVideo,
  onIngestUrl,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  const filteredVideos = videos.filter(
    (v) =>
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.channel.toLowerCase().includes(search.toLowerCase()) ||
      v.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleIngest = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    if (!customUrl.trim()) {
      setUrlError('Please enter a YouTube URL.');
      return;
    }
    try {
      onIngestUrl(customUrl.trim());
      setCustomUrl('');
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Invalid YouTube URL.');
    }
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Custom YouTube Ingestion Card */}
      <section className="glass-panel" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <h2 style={{ fontSize: 15.5, fontWeight: 600 }}>Ingest New YouTube Video</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Validates the 11-character video ID via regex before simulating caption extraction &
              FAISS indexing.
            </p>
          </div>
          <Badge variant="blue">Phase 1 · Zero-Download</Badge>
        </div>

        <form
          onSubmit={handleIngest}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Link2
              size={15}
              color="var(--text-tertiary)"
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              className="input-field"
              value={customUrl}
              onChange={(e) => {
                setCustomUrl(e.target.value);
                if (urlError) setUrlError(null);
              }}
              placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ or https://youtu.be/..."
              style={{ paddingLeft: 36 }}
            />
          </div>
          <button
            type="submit"
            disabled={isPipelineRunning}
            className="btn btn-primary"
          >
            <Play size={14} />
            Process Video
          </button>
          <button
            type="button"
            onClick={() => setCustomUrl('https://invalid-link.example.com/video')}
            className="btn btn-secondary"
            title="Test malformed URL validation"
          >
            Test Error State
          </button>
        </form>

        {urlError && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-red-soft)',
              border: '1px solid rgba(255, 69, 58, 0.3)',
              color: '#ff8a82',
              fontSize: 12.5,
            }}
          >
            <AlertCircle size={15} />
            {urlError}
          </div>
        )}

        {/* Ready-to-Click Offline Demo Links */}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: 'var(--text-tertiary)',
              marginBottom: 8,
            }}
          >
            Ready-to-Click Demo YouTube Links (Offline Mock Corpus):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {videos.slice(0, 4).map((demo) => (
              <button
                key={demo.id}
                type="button"
                disabled={isPipelineRunning}
                onClick={() => onIngestUrl(demo.url)}
                className="btn btn-secondary font-mono"
                style={{
                  padding: '6px 10px',
                  fontSize: 11.5,
                  borderColor:
                    activeVideo?.id === demo.id ? 'var(--border-accent)' : undefined,
                }}
                title={`Click to ingest & run RAG demo for: ${demo.title}`}
              >
                <Link2 size={12} color="var(--accent-blue)" />
                {demo.url.replace('https://www.', '')}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
          <Search
            size={14}
            color="var(--text-tertiary)"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            className="input-field"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter demos by title, channel, or topic..."
            style={{ paddingLeft: 34 }}
          />
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
          Showing {filteredVideos.length} of {videos.length} indexed videos
        </div>
      </div>

      {/* Video Cards Grid */}
      {filteredVideos.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ fontSize: 14, fontWeight: 600 }}>No matching videos found</p>
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
            Try clearing your search filter or ingesting a new YouTube URL above.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: 16,
          }}
        >
          {filteredVideos.map((video) => {
            const isActive = activeVideo?.id === video.id;
            return (
              <article
                key={video.id}
                className="glass-card glass-card-interactive"
                style={{
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderColor: isActive ? 'var(--border-accent)' : undefined,
                }}
              >
                <div>
                  {/* Thumbnail Banner */}
                  <div
                    style={{
                      height: 132,
                      borderRadius: 'var(--radius-sm)',
                      background: video.thumbnailGradient,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      marginBottom: 14,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Badge variant={isActive ? 'emerald' : 'neutral'}>
                        {isActive ? (
                          <>
                            <CheckCircle2 size={11} /> Active
                          </>
                        ) : (
                          video.category
                        )}
                      </Badge>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'rgba(0, 0, 0, 0.45)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Clock size={11} /> {video.duration}
                      </span>
                    </div>

                    <div className="font-mono" style={{ fontSize: 11, opacity: 0.9 }}>
                      youtube.com/watch?v={video.youtubeId}
                    </div>
                  </div>

                  <h3
                    style={{
                      fontSize: 14.5,
                      fontWeight: 600,
                      lineHeight: 1.35,
                      marginBottom: 6,
                    }}
                  >
                    {video.title}
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 12 }}>
                    {video.channel} · {video.publishedAt}
                  </div>

                  <div
                    className="font-mono"
                    style={{
                      display: 'flex',
                      gap: 12,
                      fontSize: 11.5,
                      color: 'var(--text-secondary)',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.03)',
                      marginBottom: 14,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Layers size={12} color="var(--accent-blue)" />
                      {video.stats.chunkCount} chunks
                    </span>
                    <span>·</span>
                    <span>{video.stats.transcriptWords.toLocaleString()} words</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => onSelectVideo(video, true)}
                    disabled={isPipelineRunning}
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: 12.5, padding: '8px 12px' }}
                  >
                    <Play size={13} />
                    Process & Index
                  </button>
                  <button
                    onClick={() => {
                      onSelectVideo(video, false);
                      onNavigate('chat');
                    }}
                    className="btn btn-secondary"
                    style={{ fontSize: 12.5, padding: '8px 12px' }}
                  >
                    <MessageSquareText size={13} />
                    Chat
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
