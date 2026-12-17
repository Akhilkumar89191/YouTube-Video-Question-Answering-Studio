import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Database,
  Trash2,
  SlidersHorizontal,
} from 'lucide-react';
import { ChatMessage, RetrievedSource, VideoRecord } from '../../types/rag';
import { queryVideoRag } from '../../services/ragService';
import { Badge } from '../ui/Badge';

interface ChatViewProps {
  activeVideo: VideoRecord | null;
  messages: ChatMessage[];
  onAddMessages: (newMessages: ChatMessage[]) => void;
  onClearChat: () => void;
  onJumpToTimestamp: (video: VideoRecord, startSec: number) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  activeVideo,
  messages,
  onAddMessages,
  onClearChat,
  onJumpToTimestamp,
}) => {
  const [input, setInput] = useState('');
  const [topK, setTopK] = useState(4);
  const [isQuerying, setIsQuerying] = useState(false);
  const [selectedSources, setSelectedSources] = useState<RetrievedSource[]>([]);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.sources && m.sources.length > 0);
    if (lastAssistant?.sources) {
      setSelectedSources(lastAssistant.sources);
    } else {
      setSelectedSources([]);
    }
  }, [messages]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isQuerying]);

  if (!activeVideo) {
    return (
      <div className="glass-card" style={{ padding: 42, textAlign: 'center' }}>
        <p style={{ fontSize: 15, fontWeight: 600 }}>No Video Selected</p>
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 6 }}>
          Select a video from the Video Library to start asking grounded questions.
        </p>
      </div>
    );
  }

  const handleAsk = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isQuerying) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    onAddMessages([userMsg]);
    setInput('');
    setIsQuerying(true);

    try {
      const assistantMsg = await queryVideoRag(activeVideo, trimmed, topK);
      onAddMessages([assistantMsg]);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div
      className="animate-in chat-workspace-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 1fr)',
        gap: 18,
        alignItems: 'start',
      }}
    >
      {/* Left: Chat Thread & Prompt Composer */}
      <section
        className="glass-panel"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 136px)',
          minHeight: 540,
          overflow: 'hidden',
        }}
      >
        {/* Chat Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeVideo.title}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>
              Strict Context-Only Prompting · Temperature = 0.0
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: 'var(--text-secondary)',
                padding: '5px 10px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <SlidersHorizontal size={12} />
              Top-K:
              <select
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <option value={2} style={{ background: '#12151f' }}>2</option>
                <option value={3} style={{ background: '#12151f' }}>3</option>
                <option value={4} style={{ background: '#12151f' }}>4</option>
              </select>
            </label>

            {messages.length > 0 && (
              <button
                onClick={onClearChat}
                className="btn btn-ghost"
                style={{ padding: '6px 9px', fontSize: 12 }}
                title="Clear conversation"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', maxWidth: 520, textAlign: 'center', padding: '20px 8px' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: 'var(--accent-blue-soft)',
                  border: '1px solid rgba(10, 132, 255, 0.3)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <Sparkles size={20} color="#0a84ff" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>
                Ask anything about this video
              </h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 18 }}>
                Every answer is grounded in Top-{topK} FAISS transcript chunks with clickable
                timestamps. Out-of-scope questions trigger deterministic abstention.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeVideo.suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleAsk(q)}
                    className="glass-card glass-card-interactive"
                    style={{
                      padding: '10px 14px',
                      textAlign: 'left',
                      fontSize: 12.5,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '88%',
                    padding: '12px 15px',
                    borderRadius:
                      msg.role === 'user'
                        ? '16px 16px 4px 16px'
                        : '16px 16px 16px 4px',
                    background:
                      msg.role === 'user'
                        ? 'linear-gradient(135deg, #0a84ff 0%, #5e5ce6 100%)'
                        : 'rgba(255, 255, 255, 0.045)',
                    border:
                      msg.role === 'user'
                        ? 'none'
                        : '1px solid var(--border-default)',
                    fontSize: 13.5,
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {msg.content}

                  {msg.role === 'assistant' && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginTop: 12,
                        paddingTop: 10,
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      {msg.abstained ? (
                        <Badge variant="amber">
                          <ShieldAlert size={11} /> Guardrail Abstained
                        </Badge>
                      ) : (
                        <Badge variant="emerald">
                          <ShieldCheck size={11} /> Grounded in Transcript
                        </Badge>
                      )}

                      {msg.latencyMs && (
                        <span className="font-mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                          {msg.latencyMs}ms · {msg.model}
                        </span>
                      )}

                      {msg.sources && msg.sources.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginLeft: 'auto' }}>
                          {msg.sources.slice(0, 2).map((src) => (
                            <button
                              key={src.chunkId}
                              onClick={() => onJumpToTimestamp(activeVideo, src.startSec)}
                              className="font-mono"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '2px 7px',
                                borderRadius: 6,
                                background: 'var(--accent-blue-soft)',
                                color: '#66b3ff',
                                fontSize: 11,
                              }}
                            >
                              <Clock size={10} />
                              {src.timestamp}
                            </button>
                          ))}
                          <button
                            onClick={() => setSelectedSources(msg.sources ?? [])}
                            className="btn-secondary"
                            style={{
                              padding: '2px 8px',
                              borderRadius: 6,
                              fontSize: 11,
                            }}
                          >
                            Inspect {msg.sources.length} Sources
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <span
                  style={{
                    fontSize: 10.5,
                    color: 'var(--text-muted)',
                    marginTop: 4,
                    padding: '0 4px',
                  }}
                >
                  {msg.createdAt}
                </span>
              </div>
            ))
          )}

          {isQuerying && (
            <div
              className="glass-card"
              style={{ padding: 14, maxWidth: '82%', display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <div style={{ fontSize: 12, color: '#66b3ff', fontWeight: 500 }}>
                Embedding query & retrieving Top-{topK} FAISS chunks...
              </div>
              <div className="skeleton" style={{ height: 12, width: '92%' }} />
              <div className="skeleton" style={{ height: 12, width: '74%' }} />
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(input);
          }}
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            gap: 10,
            background: 'rgba(8, 10, 15, 0.55)',
          }}
        >
          <input
            type="text"
            className="input-field"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question grounded in the video transcript..."
            disabled={isQuerying}
          />
          <button
            type="submit"
            disabled={isQuerying || !input.trim()}
            className="btn btn-primary"
          >
            <Send size={14} />
            Send
          </button>
        </form>
      </section>

      {/* Right: Source Attribution Drawer */}
      <aside
        className="glass-panel"
        style={{
          padding: 18,
          maxHeight: 'calc(100vh - 136px)',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Database size={15} color="var(--accent-purple)" />
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Source Attribution</h3>
          </div>
          <Badge variant="purple">Top-{topK} FAISS</Badge>
        </div>

        {selectedSources.length === 0 ? (
          <div
            style={{
              padding: '28px 14px',
              textAlign: 'center',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px dashed var(--border-default)',
              color: 'var(--text-tertiary)',
              fontSize: 12.5,
            }}
          >
            Ask a question in the chat to inspect retrieved transcript chunks, cosine similarity
            scores, and clickable video timestamps.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {selectedSources.map((src, idx) => {
              const pct = Math.round(src.similarityScore * 100);
              return (
                <div
                  key={src.chunkId}
                  className="glass-card"
                  style={{
                    padding: 13,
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Badge variant="neutral">Rank #{idx + 1}</Badge>
                      <span className="font-mono" style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                        Chunk {src.chunkIndex}
                      </span>
                    </div>

                    <button
                      onClick={() => onJumpToTimestamp(activeVideo, src.startSec)}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: 'var(--accent-blue-soft)',
                        color: '#66b3ff',
                        fontSize: 11,
                        fontWeight: 500,
                      }}
                    >
                      <Clock size={11} />
                      {src.timestamp}
                    </button>
                  </div>

                  {/* Similarity Score Bar */}
                  <div style={{ marginBottom: 9 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11,
                        color: 'var(--text-secondary)',
                        marginBottom: 4,
                      }}
                    >
                      <span>Cosine Similarity</span>
                      <span className="font-mono" style={{ color: pct >= 60 ? '#5ce37d' : '#ffba49' }}>
                        {src.similarityScore.toFixed(2)} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 5,
                        borderRadius: 9999,
                        background: 'rgba(255, 255, 255, 0.07)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background:
                            pct >= 60
                              ? 'linear-gradient(90deg, #0a84ff, #30d158)'
                              : 'linear-gradient(90deg, #ff9f0a, #ff453a)',
                        }}
                      />
                    </div>
                  </div>

                  <p style={{ fontSize: 12.5, color: 'var(--text-primary)', lineHeight: 1.55 }}>
                    {src.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </aside>

      <style>{`
        @media (max-width: 1080px) {
          .chat-workspace-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
