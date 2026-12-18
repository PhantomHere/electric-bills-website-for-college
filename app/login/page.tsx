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
        .diia-bg {
          background: #eef4f8;
        }

        .diia-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(95px);
          opacity: 0.75;
          will-change: transform;
        }

        /* Soft mint-teal (top-left) */
        .diia-blob-1 {
          width: 60vw;
          height: 60vw;
          max-width: 780px;
          max-height: 780px;
          top: -18%;
          left: -12%;
          background: radial-gradient(circle, #b9f3e4 0%, rgba(185, 243, 228, 0) 70%);
          animation: diiaFloat1 18s ease-in-out infinite;
        }

        /* Clear sky blue (top-right / center) */
        .diia-blob-2 {
          width: 55vw;
          height: 55vw;
          max-width: 720px;
          max-height: 720px;
          top: -10%;
          right: -15%;
          background: radial-gradient(circle, #b8dcff 0%, rgba(184, 220, 255, 0) 70%);
          animation: diiaFloat2 22s ease-in-out infinite;
        }

        /* Soft lavender / lilac (bottom-left) */
        .diia-blob-3 {
          width: 58vw;
          height: 58vw;
          max-width: 760px;
          max-height: 760px;
          bottom: -22%;
          left: 10%;
          background: radial-gradient(circle, #e2d4ff 0%, rgba(226, 212, 255, 0) 70%);
          animation: diiaFloat3 20s ease-in-out infinite;
        }

        /* Subtle warm peach-yellow accent (bottom-right) */
        .diia-blob-4 {
          width: 48vw;
          height: 48vw;
          max-width: 620px;
          max-height: 620px;
          bottom: -15%;
          right: -8%;
          background: radial-gradient(circle, #fff0c2 0%, rgba(255, 240, 194, 0) 70%);
          animation: diiaFloat4 24s ease-in-out infinite;
        }

        /* Very light diagonal holographic sheen */
        .diia-sheen {
          background: linear-gradient(
            125deg,
            rgba(255, 255, 255, 0.35) 0%,
            rgba(255, 255, 255, 0.05) 45%,
            rgba(255, 255, 255, 0.3) 100%
          );
          backdrop-filter: blur(20px);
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
      `}</style>
    </div>
  );
}