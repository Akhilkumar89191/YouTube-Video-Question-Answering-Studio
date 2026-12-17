import React, { useState } from 'react';
import { Search, Clock, FileText, Boxes, Sparkles } from 'lucide-react';
import { VideoRecord } from '../../types/rag';
import { Badge } from '../ui/Badge';

interface TranscriptViewProps {
  activeVideo: VideoRecord | null;
  onJumpToTimestamp: (video: VideoRecord, startSec: number) => void;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  activeVideo,
  onJumpToTimestamp,
}) => {
  const [tab, setTab] = useState<'transcript' | 'chunks'>('transcript');
  const [showRaw, setShowRaw] = useState(false);
  const [query, setQuery] = useState('');

  if (!activeVideo) {
    return (
      <div className="glass-card" style={{ padding: 42, textAlign: 'center' }}>
        <p style={{ fontSize: 15, fontWeight: 600 }}>No Video Selected</p>
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 6 }}>
          Select a video from the Video Library to inspect its transcript and vector chunks.
        </p>
      </div>
    );
  }

  const filteredSegments = activeVideo.transcript.filter((seg) =>
    (showRaw ? seg.text : seg.cleanedText).toLowerCase().includes(query.toLowerCase())
  );

  const filteredChunks = activeVideo.chunks.filter((chunk) =>
    chunk.text.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Controls Header */}
      <section
        className="glass-panel"
        style={{
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={() => setTab('transcript')}
            className={`btn ${tab === 'transcript' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <FileText size={14} />
            Transcript ({activeVideo.transcript.length})
          </button>
          <button
            onClick={() => setTab('chunks')}
            className={`btn ${tab === 'chunks' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Boxes size={14} />
            Vector Chunks ({activeVideo.chunks.length})
          </button>
          {tab === 'transcript' && (
            <button
              onClick={() => setShowRaw((prev) => !prev)}
              className="btn btn-secondary"
              title="Compare raw YouTube captions vs regex-cleaned prose"
            >
              <Sparkles size={14} color={showRaw ? 'var(--accent-amber)' : 'var(--accent-emerald)'} />
              {showRaw ? 'Showing Raw Captions' : 'Showing Cleaned Prose'}
            </button>
          )}
        </div>

        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
          <Search
            size={14}
            color="var(--text-tertiary)"
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            className="input-field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${tab === 'transcript' ? 'transcript' : 'vector chunks'}...`}
            style={{ paddingLeft: 32 }}
          />
        </div>
      </section>

      {/* Content List */}
      {tab === 'transcript' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredSegments.length === 0 ? (
            <div className="glass-card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)' }}>
              No transcript segments match "{query}".
            </div>
          ) : (
            filteredSegments.map((seg) => (
              <div
                key={seg.id}
                className="glass-card"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                }}
              >
                <button
                  onClick={() => onJumpToTimestamp(activeVideo, seg.startSec)}
                  className="font-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 9px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--accent-blue-soft)',
                    border: '1px solid rgba(10, 132, 255, 0.3)',
                    color: '#66b3ff',
                    fontSize: 12,
                    fontWeight: 500,
                    flexShrink: 0,
                  }}
                  title="Jump to timestamp in video"
                >
                  <Clock size={11} />
                  {seg.timestamp}
                </button>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {seg.speaker ?? 'Speaker'}
                    </span>
                    {showRaw && seg.text !== seg.cleanedText && (
                      <Badge variant="amber">Contains Noise Tags</Badge>
                    )}
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                    {showRaw ? seg.text : seg.cleanedText}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
            gap: 14,
          }}
        >
          {filteredChunks.map((chunk) => (
            <div key={chunk.id} className="glass-card" style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Badge variant="purple">Chunk #{chunk.index}</Badge>
                  <span className="font-mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                    chars {chunk.startChar}–{chunk.endChar}
                  </span>
                </div>
                <button
                  onClick={() => onJumpToTimestamp(activeVideo, chunk.startSec)}
                  className="font-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: 'rgba(255, 255, 255, 0.06)',
                    color: '#66b3ff',
                    fontSize: 11.5,
                  }}
                >
                  <Clock size={11} />
                  {chunk.timestamp}
                </button>
              </div>

              <p
                style={{
                  fontSize: 13,
                  color: 'var(--text-primary)',
                  lineHeight: 1.55,
                  marginBottom: 12,
                }}
              >
                {chunk.text}
              </p>

              <div
                className="font-mono"
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(6, 7, 10, 0.72)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: 10.5,
                  color: 'var(--text-tertiary)',
                }}
              >
                <div style={{ color: 'var(--text-secondary)', marginBottom: 3 }}>
                  384-d Embedding Preview ({chunk.tokenCount} tokens · L2 norm {chunk.norm.toFixed(1)})
                </div>
                [{chunk.embeddingPreview.map((v) => v.toFixed(3)).join(', ')}, ...]
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
