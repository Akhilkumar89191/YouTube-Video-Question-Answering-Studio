import React, { useEffect, useRef, useState } from 'react';
import { X, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import { DemoUser } from '../../types/rag';

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'user-akhil',
    name: 'Gedela Akhil Kumar',
    email: 'akhil.kumar@svpec.edu.in',
    role: 'Project Author · CSE',
    initials: 'AK',
    avatarGradient: 'linear-gradient(135deg, #0a84ff 0%, #5e5ce6 100%)',
  },
  {
    id: 'user-reviewer',
    name: 'Dr. Ramesh Naidu',
    email: 'ramesh.naidu@svpec.edu.in',
    role: 'Faculty Guide · Reviewer',
    initials: 'RN',
    avatarGradient: 'linear-gradient(135deg, #30d158 0%, #0a84ff 100%)',
  },
];

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: DemoUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  if (!isOpen) {
    return <dialog ref={dialogRef} style={{ display: 'none' }} />;
  }

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Guest Researcher';
    const cleanEmail = email.trim() || 'guest@tubemind.ai';
    const parts = cleanName.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    onLogin({
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: 'Demo Workspace User',
      initials,
      avatarGradient: 'linear-gradient(135deg, #bf5af2 0%, #0a84ff 100%)',
    });
    setName('');
    setEmail('');
    onClose();
  };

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
        maxWidth: 440,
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
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <ShieldCheck size={18} color="var(--accent-blue)" />
          <span style={{ fontSize: 15, fontWeight: 600 }}>Sign In to TubeMind RAG</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="btn-ghost"
          style={{ padding: 6, borderRadius: 8 }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              color: 'var(--text-tertiary)',
              marginBottom: 10,
            }}
          >
            One-Click Demo Profiles
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  onLogin(u);
                  onClose();
                }}
                className="glass-card glass-card-interactive"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '11px 13px',
                  width: '100%',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: u.avatarGradient,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#fff',
                    }}
                  >
                    {u.initials}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>
                      {u.role} · {u.email}
                    </div>
                  </div>
                </div>
                <UserCheck size={15} color="var(--accent-blue)" />
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: 'var(--text-muted)',
            fontSize: 11.5,
          }}
        >
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          <span>OR CUSTOM DEMO SIGN IN</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
        </div>

        <form onSubmit={handleCustomLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name (e.g. Anuj Saini)"
          />
          <input
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address (optional)"
          />
          <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
            <LogIn size={14} />
            Continue to Workspace
          </button>
        </form>
      </div>
    </dialog>
  );
};
