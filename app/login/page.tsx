'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useSession } from '@/lib/session-provider';
import { AuthShell } from '@/components/AuthShell';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/Button';

const HCAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY ?? '63bc31c6-528e-4cae-acde-fa902112dd58';

export default function LoginPage() {
  const { login } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha | null>(null);
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function attempt(e: string, p: string, token?: string | null) {
    setLoading(true);
    setError(null);
    const res = await login(e, p, token ?? undefined);
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Could not log in.');
      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f7f8fa]">
        <div className="auth-grid absolute inset-0 opacity-40" />
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-orb auth-orb-3" />
      </div>

      <AuthShell
        title="Log in"
        subtitle="Welcome back to your electricity account."
        panel={null}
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <FormField
            label="Password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            right={
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#888] hover:text-black"
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            required
          />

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

          {error && (
            <p role="alert" className="rounded-xl bg-[#fde8e8] px-4 py-3 text-sm text-[#a02828]">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" loading={loading}>
            Log in
          </Button>
        </form>
        <p className="mt-6 text-sm text-[#666]">
          New here?{' '}
          <Link href="/register" className="font-semibold text-[#1a1a1a] underline">
            Create an account
          </Link>
        </p>
      </AuthShell>

      <style jsx>{`
        .auth-grid {
          background-image:
            linear-gradient(to right, rgba(26, 26, 26, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(26, 26, 26, 0.06) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse at center, black 35%, transparent 80%);
          animation: gridDrift 20s linear infinite;
        }

        .auth-orb {
          position: absolute;
          border-radius: 9999px;
          filter: blur(80px);
          opacity: 0.55;
        }

        .auth-orb-1 {
          width: 420px;
          height: 420px;
          top: -120px;
          left: -100px;
          background: #dbeafe;
          animation: float1 16s ease-in-out infinite;
        }

        .auth-orb-2 {
          width: 380px;
          height: 380px;
          bottom: -100px;
          right: -80px;
          background: #fef3c7;
          animation: float2 18s ease-in-out infinite;
        }

        .auth-orb-3 {
          width: 300px;
          height: 300px;
          top: 40%;
          left: 55%;
          background: #e0e7ff;
          animation: float3 14s ease-in-out infinite;
        }

        @keyframes gridDrift {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: 48px 48px;
          }
        }

        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(80px, 60px) scale(1.1); }
        }

        @keyframes float2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-70px, -50px) scale(1.08); }
        }

        @keyframes float3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-50px, 40px) scale(0.95); }
        }
      `}</style>
    </div>
  );
}