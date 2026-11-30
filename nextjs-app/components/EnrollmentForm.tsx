'use client';
/**
 * components/EnrollmentForm.tsx
 * Daru-l-Amni Institute — Enrollment & Assessment Form
 *
 * A bilingual (English + Arabic confirmation) React form that:
 * - POSTs JSON to /api/enroll
 * - Shows a branded success card with WhatsApp CTA on success
 * - Shows a non-intrusive fallback banner with direct WhatsApp link on error
 */
import React, { useState, useCallback } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

type SubmissionType = 'Pre-Test Assessment' | 'Full Enrollment';
type Track =
  | 'Kids & Youth (Ages 5+)'
  | 'Adult Beginners'
  | 'Sisters-Only Classes'
  | 'Brothers-Only Classes'
  | 'Families / Hifz Track';
type Program =
  | 'Noorani Qaida / Foundational Arabic Reading'
  | 'Quran Recitation with Tajweed'
  | 'Hifz (Quran Memorization) & Revision'
  | 'Islamic Studies'
  | 'Arabic Language';
type Format = '1-on-1' | 'Small Group';

interface FormState {
  submissionType: SubmissionType;
  studentName: string;
  studentAge: string;
  track: Track | '';
  quranLevel: string;
  program: Program | '';
  format: Format | '';
  preferredSchedule: string;
  email: string;
  whatsapp: string;
}

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '2348168599819';

const DIRECT_WHATSAPP = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Assalamu Alaikum! I would like to inquire about enrollment at Daru-l-Amni Institute.'
)}`;

const initialForm: FormState = {
  submissionType: 'Pre-Test Assessment',
  studentName: '',
  studentAge: '',
  track: '',
  quranLevel: '',
  program: '',
  format: '',
  preferredSchedule: '',
  email: '',
  whatsapp: '',
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function EnrollmentForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<{
    whatsappUrl: string;
    studentEmailSent: boolean;
    studentName: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      setErrorMsg(null);
      setFieldErrors([]);
      setSuccessData(null);

      try {
        const res = await fetch('/api/enroll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });

        const json = await res.json();

        if (json.success) {
          setSuccessData({
            whatsappUrl: json.whatsappUrl,
            studentEmailSent: json.studentEmailSent ?? false,
            studentName: form.studentName,
          });
          setForm(initialForm);
        } else if (res.status === 400 && json.errors) {
          setFieldErrors(json.errors as string[]);
        } else {
          // Server error — still show WhatsApp fallback
          setErrorMsg(
            json.error ??
              'Something went wrong. Please use the WhatsApp link below.'
          );
          if (json.whatsappUrl) {
            setSuccessData({
              whatsappUrl: json.whatsappUrl,
              studentEmailSent: false,
              studentName: form.studentName,
            });
          }
        }
      } catch {
        setErrorMsg(
          'Network error. Please check your connection and try again, or contact us via WhatsApp.'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [form]
  );

  // ── Success State ──────────────────────────────────────────────────────────
  if (successData && !errorMsg) {
    return (
      <div className="max-w-lg mx-auto text-center space-y-6 py-8 px-4">
        {/* Success icon */}
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border-4 border-emerald-200 flex items-center justify-center text-4xl">
          ✅
        </div>

        {/* Arabic blessing */}
        <div>
          <p className="font-arabic text-2xl text-brand-emerald font-bold leading-relaxed" dir="rtl" lang="ar">
            جَزَاكُمُ اللهُ خَيْرًا
          </p>
          <p className="text-sm text-gray-500 mt-1 italic">May Allah reward you with goodness.</p>
        </div>

        {/* English confirmation */}
        <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-200 text-left space-y-3">
          <h2 className="text-lg font-bold text-brand-emerald">
            Application Received! 🌟
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            Alhamdulillah! Your application for{' '}
            <strong>{successData.studentName}</strong> has been submitted
            successfully. Our admissions team will contact you within{' '}
            <strong>24–48 hours (WAT)</strong>.
          </p>

          {successData.studentEmailSent ? (
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-white rounded-lg px-4 py-2.5 border border-emerald-200">
              <span>📧</span>
              <span>A confirmation email has been sent to your inbox.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-4 py-2.5 border border-amber-200">
              <span>📋</span>
              <span>Please use WhatsApp below to confirm your application directly.</span>
            </div>
          )}
        </div>

        {/* WhatsApp CTA */}
        <a
          href={successData.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 w-full py-4 px-6
                     bg-gradient-to-r from-green-500 to-emerald-500
                     hover:from-green-600 hover:to-emerald-600
                     text-white font-bold text-base rounded-2xl shadow-lg
                     hover:shadow-xl transition-all duration-200"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
          </svg>
          Complete Confirmation on WhatsApp
        </a>

        <button
          onClick={() => { setSuccessData(null); setForm(initialForm); }}
          className="text-sm text-gray-400 hover:text-gray-600 underline transition"
        >
          Submit another application
        </button>
      </div>
    );
  }

  // ── Form ───────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg mx-auto px-4" noValidate>

      {/* Error banner */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex flex-col gap-2">
          <span>⚠️ {errorMsg}</span>
          <a href={DIRECT_WHATSAPP} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-1.5 font-bold text-green-700 hover:text-green-900 transition">
            💬 Contact us directly on WhatsApp →
          </a>
        </div>
      )}

      {/* Field validation errors */}
      {fieldErrors.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <p className="font-bold mb-2">Please correct the following:</p>
          <ul className="list-disc list-inside space-y-1">
            {fieldErrors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      {/* Submission Type */}
      <div>
        <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
          Submission Type *
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(['Pre-Test Assessment', 'Full Enrollment'] as SubmissionType[]).map((t) => (
            <label key={t}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition text-sm font-semibold
                ${form.submissionType === t
                  ? 'border-brand-emerald bg-emerald-50 text-brand-emerald'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
              <input type="radio" name="submissionType" value={t}
                checked={form.submissionType === t} onChange={handleChange}
                className="sr-only" />
              <span>{t === 'Pre-Test Assessment' ? '📝' : '✅'}</span>
              {t}
            </label>
          ))}
        </div>
      </div>

      {/* Student Name */}
      <div>
        <label htmlFor="studentName" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          Student&apos;s Full Name *
        </label>
        <input id="studentName" name="studentName" type="text"
          value={form.studentName} onChange={handleChange}
          placeholder="e.g. Abdullah Ibrahim"
          required minLength={2}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
      </div>

      {/* Age + Track */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="studentAge" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
            Student Age *
          </label>
          <input id="studentAge" name="studentAge" type="number"
            value={form.studentAge} onChange={handleChange}
            placeholder="e.g. 8" min={5} max={99} required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                       focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
        </div>
        <div>
          <label htmlFor="track" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
            Learning Track *
          </label>
          <select id="track" name="track" value={form.track} onChange={handleChange} required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                       focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition bg-white">
            <option value="">Select track…</option>
            <option>Kids &amp; Youth (Ages 5+)</option>
            <option>Adult Beginners</option>
            <option>Sisters-Only Classes</option>
            <option>Brothers-Only Classes</option>
            <option>Families / Hifz Track</option>
          </select>
        </div>
      </div>

      {/* Program */}
      <div>
        <label htmlFor="program" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          Desired Program *
        </label>
        <select id="program" name="program" value={form.program} onChange={handleChange} required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition bg-white">
          <option value="">Select program…</option>
          <option>Noorani Qaida / Foundational Arabic Reading</option>
          <option>Quran Recitation with Tajweed</option>
          <option>Hifz (Quran Memorization) &amp; Revision</option>
          <option>Islamic Studies</option>
          <option>Arabic Language</option>
        </select>
      </div>

      {/* Format */}
      <div>
        <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
          Class Format *
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(['1-on-1', 'Small Group'] as Format[]).map((f) => (
            <label key={f}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition text-sm font-semibold
                ${form.format === f
                  ? 'border-brand-emerald bg-emerald-50 text-brand-emerald'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
              <input type="radio" name="format" value={f}
                checked={form.format === f} onChange={handleChange}
                className="sr-only" />
              <span>{f === '1-on-1' ? '👤' : '👥'}</span>
              {f} via Google Meet
            </label>
          ))}
        </div>
      </div>

      {/* Quran Level */}
      <div>
        <label htmlFor="quranLevel" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          Current Quran Level *
        </label>
        <input id="quranLevel" name="quranLevel" type="text"
          value={form.quranLevel} onChange={handleChange}
          placeholder="e.g. Complete beginner / Halfway through Juz Amma"
          required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
      </div>

      {/* Preferred Schedule */}
      <div>
        <label htmlFor="preferredSchedule" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          Preferred Days &amp; Times{' '}
          <span className="normal-case font-normal text-gray-400">(WAT — West Africa Time, UTC+1)</span> *
        </label>
        <input id="preferredSchedule" name="preferredSchedule" type="text"
          value={form.preferredSchedule} onChange={handleChange}
          placeholder="e.g. Mon/Wed 6:00–7:00 PM WAT"
          required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
        <p className="text-xs text-gray-400 mt-1">
          Classes run on West Africa Time (WAT). Your local time:{' '}
          <LocalTimeHint />
        </p>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          Parent / Student Email *
        </label>
        <input id="email" name="email" type="email"
          value={form.email} onChange={handleChange}
          placeholder="you@example.com" required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
      </div>

      {/* WhatsApp */}
      <div>
        <label htmlFor="whatsapp" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
          WhatsApp Number *
        </label>
        <input id="whatsapp" name="whatsapp" type="tel"
          value={form.whatsapp} onChange={handleChange}
          placeholder="+44 7700 900000 or +234 8XX XXX XXXX" required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-emerald
                     focus:ring-2 focus:ring-brand-emerald/20 outline-none text-sm transition" />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-4 px-6 font-bold text-white rounded-2xl shadow-md
                   bg-gradient-to-r from-brand-emerald to-emerald-600
                   hover:from-brand-emerald-dark hover:to-emerald-700
                   disabled:opacity-60 disabled:cursor-not-allowed
                   transition-all duration-200 flex items-center justify-center gap-2 text-sm"
      >
        {isSubmitting ? (
          <>
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Sending Application…
          </>
        ) : (
          <>
            {form.submissionType === 'Pre-Test Assessment'
              ? '📝 Book Free Assessment'
              : '✅ Submit Enrollment Application'}
          </>
        )}
      </button>

      {/* WhatsApp fallback */}
      <p className="text-center text-xs text-gray-400">
        Prefer to apply directly?{' '}
        <a href={DIRECT_WHATSAPP} target="_blank" rel="noopener noreferrer"
           className="text-green-600 font-semibold hover:underline">
          Message us on WhatsApp →
        </a>
      </p>

    </form>
  );
}

// ─── Local Time Hint ──────────────────────────────────────────────────────────

function LocalTimeHint() {
  const [localTime] = useState(() => {
    try {
      const now = new Date();
      const watOffset = 60; // WAT = UTC+1
      const localOffset = -now.getTimezoneOffset();
      const diffH = (localOffset - watOffset) / 60;
      const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const sign = diffH >= 0 ? '+' : '';
      return `Your timezone (${tzName}) is WAT ${sign}${diffH}h`;
    } catch {
      return 'Please specify in WAT (UTC+1)';
    }
  });
  return <span className="text-brand-emerald font-medium">{localTime}</span>;
}
