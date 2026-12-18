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
  const [loading, setLoading] = useState(false);

  // Restore last used email on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVED_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRememberEmail(true);
      }
    } catch {
    }
  }, []);

  function updateCapsLock(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(e.getModifierState('CapsLock'));
  }

  async function attempt(rawEmail: string, p: string, token?: string | null) {
    const cleanEmail = rawEmail.trim();
    if (!cleanEmail || !p) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    const res = await login(cleanEmail, p, token ?? undefined);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Could not log in.');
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
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="diia-bg pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="diia-blob diia-blob-1" />
        <div className="diia-blob diia-blob-2" />
        <div className="diia-blob diia-blob-3" />
        <div className="diia-blob diia-blob-4" />
        <div className="diia-sheen absolute inset-0" />
      </div>

      <AuthShell
        title="Log in"
        subtitle="Welcome back to your electricity account."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!captchaToken) {
              setError('Please complete the CAPTCHA check.');
              return;
            }
            attempt(email, password, captchaToken);
          }}
          className="space-y-4"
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
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#888] transition-colors hover:text-black"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              required
            />
            {capsLockOn && (
              <p className="flex items-center gap-1.5 text-xs text-amber-700" role="status">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Caps Lock is on
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex cursor-pointer select-none items-center gap-2 text-[#555]">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
                className="h-4 w-4 rounded border-[#ccc] accent-black"
              />
              Remember email
            </label>
            <Link
              href="/forgot-password"
              className="font-medium text-[#555] underline-offset-2 hover:text-[#1a1a1a] hover:underline"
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
                setError('CAPTCHA failed to load. Please try again.');
              }}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#fde8e8] px-4 py-3 text-sm text-[#a02828]">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#666]">
          New here?{' '}
          <Link href="/register" className="font-semibold text-[#1a1a1a] underline underline-offset-2">
            Create an account
          </Link>
        </p>
      </AuthShell>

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
          .diia-blob {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}