import React, { useState } from 'react';
import {
  Sparkles,
  ListChecks,
  HelpCircle,
  BookOpen,
  RefreshCw,
  Copy,
  Clock,
} from 'lucide-react';
import { StudioToolType, VideoRecord } from '../../types/rag';
import { generateStudioArtifact } from '../../services/ragService';
import { Badge } from '../ui/Badge';

interface StudioViewProps {
  activeVideo: VideoRecord | null;
  onJumpToTimestamp: (video: VideoRecord, startSec: number) => void;
  onNotify: (title: string, message?: string) => void;
}

const STUDIO_TABS: Array<{ id: StudioToolType; label: string; icon: React.ReactNode }> = [
  { id: 'summary', label: 'Executive Summary', icon: <Sparkles size={14} /> },
  { id: 'takeaways', label: 'Key Takeaways', icon: <ListChecks size={14} /> },
  { id: 'faqs', label: 'Smart FAQs', icon: <HelpCircle size={14} /> },
  { id: 'chapters', label: 'Chapter Breakdown', icon: <BookOpen size={14} /> },
];

export const StudioView: React.FC<StudioViewProps> = ({
  activeVideo,
  onJumpToTimestamp,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<StudioToolType>('summary');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!activeVideo) {
    return (
      <div className="glass-card" style={{ padding: 42, textAlign: 'center' }}>
        <p style={{ fontSize: 15, fontWeight: 600 }}>No Video Selected</p>
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 6 }}>
          Select a video from the Video Library to generate summaries, takeaways, FAQs, and
          chapters.
        </p>
      </div>
    );
  }

  const handleRegenerate = async () => {
    setIsGenerating(true);
    try {
      await generateStudioArtifact(activeVideo, activeTab);
      onNotify('Artifact Regenerated', `Updated ${activeTab} from grounded FAISS chunks.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    let text = '';
    if (activeTab === 'summary') {
      text = `${activeVideo.studio.summary.tldr}\n\n${activeVideo.studio.summary.detailed}`;
    } else if (activeTab === 'takeaways') {
      text = activeVideo.studio.takeaways.map((t, i) => `${i + 1}. ${t}`).join('\n');
    } else if (activeTab === 'faqs') {
      text = activeVideo.studio.faqs
        .map((f) => `Q: ${f.question}\nA: ${f.answer} (${f.timestamp})`)
        .join('\n\n');
    } else {
      text = activeVideo.studio.chapters
        .map((c) => `[${c.timestamp}] ${c.title}: ${c.summary}`)
        .join('\n');
    }
    navigator.clipboard?.writeText(text);
    onNotify('Copied to Clipboard', 'Studio output copied in clean markdown/text format.');
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Studio Controls */}
      <section
        className="glass-panel"
        style={{
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {STUDIO_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleCopy} className="btn btn-secondary">
            <Copy size={13} />
            Copy
          </button>
          <button
            onClick={handleRegenerate}
            disabled={isGenerating}
            className="btn btn-secondary"
          >
            <RefreshCw size={13} className={isGenerating ? 'spin-icon' : ''} />
            {isGenerating ? 'Synthesizing...' : 'Regenerate'}
          </button>
        </div>
      </section>

      {/* Studio Output Panel */}
      <section className="glass-card" style={{ padding: 24 }}>
        {isGenerating ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="skeleton" style={{ height: 18, width: '42%' }} />
            <div className="skeleton" style={{ height: 14, width: '96%' }} />
            <div className="skeleton" style={{ height: 14, width: '88%' }} />
            <div className="skeleton" style={{ height: 14, width: '76%' }} />
          </div>
        ) : activeTab === 'summary' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge variant="blue">Target Audience: {activeVideo.studio.summary.audience}</Badge>
              <Badge variant="purple">{activeVideo.studio.summary.readingTime}</Badge>
            </div>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#66b3ff', marginBottom: 6 }}>
                TL;DR
              </h3>
              <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6 }}>
                {activeVideo.studio.summary.tldr}
              </p>
            </div>
            <div
              style={{
                padding: 16,
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Detailed Technical Synthesis
              </h4>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {activeVideo.studio.summary.detailed}
              </p>
            </div>
          </div>
        ) : activeTab === 'takeaways' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
              Key Engineering Takeaways
            </h3>
            {activeVideo.studio.takeaways.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span
                  className="font-mono"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 7,
                    background: 'var(--accent-blue-soft)',
                    color: '#66b3ff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{item}</p>
              </div>
            ))}
          </div>
        ) : activeTab === 'faqs' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeVideo.studio.faqs.map((faq) => (
              <div
                key={faq.id}
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginBottom: 8,
                  }}
                >
                  <h4 style={{ fontSize: 14, fontWeight: 600 }}>{faq.question}</h4>
                  <button
                    onClick={() => onJumpToTimestamp(activeVideo, faq.startSec)}
                    className="font-mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: 'var(--accent-blue-soft)',
                      color: '#66b3ff',
                      fontSize: 11.5,
                      flexShrink: 0,
                    }}
                  >
                    <Clock size={11} />
                    {faq.timestamp}
                  </button>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeVideo.studio.chapters.map((chapter) => (
              <div
                key={chapter.id}
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginBottom: 6,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      onClick={() => onJumpToTimestamp(activeVideo, chapter.startSec)}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: 'var(--accent-blue-soft)',
                        color: '#66b3ff',
                        fontSize: 11.5,
                      }}
                    >
                      <Clock size={11} />
                      {chapter.timestamp}
                    </button>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>{chapter.title}</h4>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {chapter.summary}
                </p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {chapter.keyConcepts.map((concept) => (
                    <Badge key={concept} variant="neutral">
                      {concept}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
