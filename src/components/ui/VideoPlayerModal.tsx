import React, { useEffect, useRef } from 'react';
import { X, ExternalLink, Clock } from 'lucide-react';
import { VideoRecord } from '../../types/rag';

interface VideoPlayerModalProps {
  video: VideoRecord | null;
  seekSec: number | null;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  seekSec,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (video && seekSec !== null) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [video, seekSec]);

  if (!video || seekSec === null) {
    return <dialog ref={dialogRef} style={{ display: 'none' }} />;
  }

  const mins = Math.floor(seekSec / 60);
  const secs = seekSec % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const embedUrl = `https://www.youtube.com/embed/${video.youtubeId}?start=${seekSec}&autoplay=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}&t=${seekSec}s`;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      style={{
        margin: 'auto',
        background: 'rgba(14, 17, 26, 0.96)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-xl)',
        padding: 0,
        maxWidth: 820,
        width: 'calc(100vw - 32px)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(24px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span
            className="font-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 9px',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--accent-blue-soft)',
              color: '#66b3ff',
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            <Clock size={12} /> {formattedTime}
          </span>
          <span
            style={{
              fontSize: 13.5,
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {video.title}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <a
            href={watchUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            style={{ padding: '6px 10px', fontSize: 12 }}
          >
            Open YouTube <ExternalLink size={12} />
          </a>
          <button
            onClick={onClose}
            aria-label="Close video timestamp preview"
            className="btn btn-ghost"
            style={{ padding: 6 }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000' }}>
        <iframe
          src={embedUrl}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 0,
          }}
        />
      </div>
    </dialog>
  );
};
