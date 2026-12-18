'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useSession } from '@/lib/session-provider';
import { AuthShell } from '@/components/AuthShell';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/Button';

const HCAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY ?? '63bc31c6-528e-4cae-acde-fa902112dd58';
const SAVED_EMAIL_KEY = 'volt_last_email';

export default function LoginPage() {
  const { login } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha | null>(null);
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mouse, setMouse] = useState({ x: 50, y: 50 });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVED_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRememberEmail(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function updateCapsLock(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(e.getModifierState('CapsLock'));
  }

  function triggerError(msg: string) {
    setError(msg);
    setShakeKey((k) => k + 1);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setMouse({ x, y });
  }

  async function attempt(rawEmail: string, p: string, token?: string | null) {
    const cleanEmail = rawEmail.trim();
    if (!cleanEmail || !p) {
      triggerError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    const res = await login(cleanEmail, p, token ?? undefined);
    setLoading(false);

    if (!res.ok) {
      triggerError(res.error ?? 'Could not log in.');
      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
      return;
    }

    try {
      if (rememberEmail) {
        window.localStorage.setItem(SAVED_EMAIL_KEY, cleanEmail);
      } else {
        window.localStorage.removeItem(SAVED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Diia-style holographic mesh gradient + cursor spotlight + subtle grain */}
      <div aria-hidden="true" className="diia-bg pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="diia-blob diia-blob-1" />
        <div className="diia-blob diia-blob-2" />
        <div className="diia-blob diia-blob-3" />
        <div className="diia-blob diia-blob-4" />
        <div
          className="diia-cursor-glow absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(600px circle at ${mouse.x}% ${mouse.y}%, rgba(255, 255, 255, 0.55), transparent 65%)`,
          }}
        />
        <div className="diia-sheen absolute inset-0" />
        <div className="diia-grain absolute inset-0" />
      </div>

      <div className="auth-enter relative z-10">
        <AuthShell
          title="Log in"
          subtitle="Welcome back to your electricity account."
        >
          <form
            key={error ? shakeKey : 0}
            onSubmit={(e) => {
              e.preventDefault();
              if (!captchaToken) {
                triggerError('Please complete the CAPTCHA check.');
                return;
              }
              attempt(email, password, captchaToken);
            }}
            className={`space-y-4 ${error ? 'form-shake' : ''}`}
          >
            <FormField
              label="Email"
              type="email"
              autoComplete="email"
              autoFocus={!email}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              required
            />

            <div className="space-y-1.5">
              <FormField
                label="Password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={updateCapsLock}
                onKeyUp={updateCapsLock}
                onBlur={() => setCapsLockOn(false)}
                right={
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? 'Hide password' : 'Show password'}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#888] transition-all duration-200 hover:scale-105 hover:bg-black/5 hover:text-black active:scale-95"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                required
              />
              {capsLockOn && (
                <p className="fade-in flex items-center gap-1.5 text-xs text-amber-700" role="status">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Caps Lock is on
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer select-none items-center gap-2 text-[#555] transition-colors hover:text-[#1a1a1a]">
                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(e) => setRememberEmail(e.target.checked)}
                  className="h-4 w-4 rounded border-[#ccc] accent-black transition-transform active:scale-90"
                />
                Remember email
              </label>
              <Link
                href="/forgot-password"
                className="font-medium text-[#555] underline-offset-2 transition-colors hover:text-[#1a1a1a] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <div className="flex justify-center pt-1">
              <HCaptcha
                ref={captchaRef}
                sitekey={HCAPTCHA_SITE_KEY}
                onVerify={(token) => {
                  setCaptchaToken(token);
                  setError(null);
                }}
                onExpire={() => setCaptchaToken(null)}
                onError={() => {
                  setCaptchaToken(null);
                  triggerError('CAPTCHA failed to load. Please try again.');
                }}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="fade-in rounded-xl border border-[#f5c2c2] bg-[#fde8e8]/90 px-4 py-3 text-sm text-[#a02828]"
              >
                {error}
              </p>
            )}

            <div className="pt-1">
              <Button
                type="submit"
                className="w-full transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
                loading={loading}
                disabled={loading}
              >
                Log in
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-[#666]">
            New here?{' '}
            <Link
              href="/register"
              className="font-semibold text-[#1a1a1a] underline underline-offset-2 transition-opacity hover:opacity-70"
            >
              Create an account
            </Link>
          </p>
        </AuthShell>
      </div>

      <style jsx>{`
        .diia-bg {
          background: #e6eff5;
        }

        .diia-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(85px);
          opacity: 0.85;
          will-change: transform;
        }

        .diia-blob-1 {
          width: 60vw;
          height: 60vw;
          max-width: 780px;
          max-height: 780px;
          top: -18%;
          left: -12%;
          background: radial-gradient(circle, #8be9d0 0%, rgba(139, 233, 208, 0) 70%);
          animation: diiaFloat1 18s ease-in-out infinite;
        }

        .diia-blob-2 {
          width: 55vw;
          height: 55vw;
          max-width: 720px;
          max-height: 720px;
          top: -10%;
          right: -15%;
          background: radial-gradient(circle, #90c8ff 0%, rgba(144, 200, 255, 0) 70%);
          animation: diiaFloat2 22s ease-in-out infinite;
        }

        .diia-blob-3 {
          width: 58vw;
          height: 58vw;
          max-width: 760px;
          max-height: 760px;
          bottom: -22%;
          left: 10%;
          background: radial-gradient(circle, #cbb6ff 0%, rgba(203, 182, 255, 0) 70%);
          animation: diiaFloat3 20s ease-in-out infinite;
        }

        .diia-blob-4 {
          width: 48vw;
          height: 48vw;
          max-width: 620px;
          max-height: 620px;
          bottom: -15%;
          right: -8%;
          background: radial-gradient(circle, #ffe49e 0%, rgba(255, 228, 158, 0) 70%);
          animation: diiaFloat4 24s ease-in-out infinite;
        }

        .diia-sheen {
          background: linear-gradient(
            125deg,
            rgba(255, 255, 255, 0.25) 0%,
            rgba(255, 255, 255, 0.04) 45%,
            rgba(255, 255, 255, 0.22) 100%
          );
          backdrop-filter: blur(18px);
        }

        /* Subtle anti-banding grain texture */
        .diia-grain {
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        .auth-enter {
          animation: cardEnter 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .fade-in {
          animation: fadeIn 0.22s ease-out both;
        }

        .form-shake {
          animation: shake 0.38s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        @keyframes cardEnter {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes shake {
          10%, 90% { transform: translateX(-2px); }
          20%, 80% { transform: translateX(4px); }
          30%, 50%, 70% { transform: translateX(-6px); }
          40%, 60% { transform: translateX(6px); }
        }

        @keyframes diiaFloat1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(10%, 12%) scale(1.12); }
        }

        @keyframes diiaFloat2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-12%, 14%) scale(1.08); }
        }

        @keyframes diiaFloat3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(12%, -10%) scale(1.1); }
        }

        @keyframes diiaFloat4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-10%, -12%) scale(1.06); }
        }

        @media (prefers-reduced-motion: reduce) {
          .diia-blob,
          .auth-enter,
          .fade-in,
          .form-shake {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}