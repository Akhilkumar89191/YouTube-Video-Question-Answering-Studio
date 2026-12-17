import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { ToastNotification } from '../../types/rag';

interface ToastContainerProps {
  toasts: ToastNotification[];
  onDismiss: (id: string) => void;
}

const ICON_MAP = {
  success: <CheckCircle2 size={17} color="#30d158" />,
  info: <Info size={17} color="#0a84ff" />,
  warning: <AlertTriangle size={17} color="#ff9f0a" />,
  error: <XCircle size={17} color="#ff453a" />,
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 22,
        right: 22,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 380,
        width: 'calc(100vw - 32px)',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass-panel animate-in"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '12px 14px',
            background: 'rgba(18, 21, 31, 0.92)',
            borderColor: 'rgba(255, 255, 255, 0.14)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <div style={{ marginTop: 2, flexShrink: 0 }}>{ICON_MAP[toast.type]}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              {toast.title}
            </div>
            {toast.message && (
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                  lineHeight: 1.4,
                }}
              >
                {toast.message}
              </div>
            )}
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            style={{
              color: 'var(--text-tertiary)',
              padding: 4,
              borderRadius: 6,
            }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
