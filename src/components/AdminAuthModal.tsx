import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Eye, EyeOff, KeyRound, Lock, X} from 'lucide-react';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (password: string) => Promise<{ok: boolean; message: string}>;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({open, onClose, onLogin}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    const result = await onLogin(password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message);
      return;
    }

    setPassword('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-auth-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
            className="w-full max-w-md overflow-hidden rounded-lg border border-white/15 bg-[#0F1624] text-[#F8F6F0] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#C8A25A]/15 text-[#C8A25A]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="admin-auth-title" className="font-serif-display text-xl font-semibold">
                    Admin Sign In
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Enter your administrator password to edit website content.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign-in dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-[#CBD5E1] hover:border-[#C8A25A] hover:text-[#F8F6F0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#E2E8F0]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    autoFocus
                    required
                    className="min-h-[44px] w-full rounded-md border border-white/15 bg-[#090D16] pr-10 pl-9 text-sm text-[#F8F6F0] placeholder-[#64748B] focus:border-[#C8A25A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8F6F0]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="rounded bg-[#7F1D1D]/40 px-3 py-2 text-xs text-[#FCA5A5]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#C8A25A] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#090D16] transition-colors hover:bg-[#DFBE7D] disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Sign In'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
