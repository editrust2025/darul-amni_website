/**
 * lib/resend.ts
 * Daru-l-Amni Institute — Resend Email Client
 *
 * Exports a singleton Resend instance. Must only be imported in
 * server-side code (API Routes, Server Actions, Route Handlers).
 */
import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey || apiKey === 're_your_api_key_here') {
  console.warn(
    '⚠️  [Daru-l-Amni] RESEND_API_KEY is missing or still set to the placeholder value.\n' +
    '   Email sending will fail until a real key is provided in .env.local.\n' +
    '   Get your key at https://resend.com/api-keys'
  );
}

export const resend = new Resend(apiKey ?? 'missing_key');

/** Configured sender address (falls back to Resend sandbox during pre-DNS-verification) */
export const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ??
  'Daru-l-Amni Institute <onboarding@resend.dev>';

/** Admissions inbox */
export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL ?? 'admissions@darulamni.com';

/** WhatsApp number (digits only, no +) */
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '2348168599819';
