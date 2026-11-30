/**
 * app/api/enroll/route.ts
 * Daru-l-Amni Institute — Enrollment & Assessment API Route
 *
 * POST /api/enroll
 * Validates the submission, fires two concurrent Resend emails
 * (student receipt + admissions notification), and returns a
 * pre-filled WhatsApp confirmation URL.
 */
import { NextRequest, NextResponse } from 'next/server';
import { resend, FROM_EMAIL, ADMIN_EMAIL, WHATSAPP_NUMBER } from '@/lib/resend';
import { buildStudentEmail } from '@/emails/student-confirmation';
import { buildAdminEmail } from '@/emails/admin-notification';

// ─── Types ───────────────────────────────────────────────────────────────────

export type SubmissionType = 'Pre-Test Assessment' | 'Full Enrollment';

export type Track =
  | 'Kids & Youth (Ages 5+)'
  | 'Adult Beginners'
  | 'Sisters-Only Classes'
  | 'Brothers-Only Classes'
  | 'Families / Hifz Track';

export type Program =
  | 'Noorani Qaida / Foundational Arabic Reading'
  | 'Quran Recitation with Tajweed'
  | 'Hifz (Quran Memorization) & Revision'
  | 'Islamic Studies'
  | 'Arabic Language';

export type Format = '1-on-1' | 'Small Group';

export interface EnrollmentPayload {
  submissionType: SubmissionType;
  studentName: string;
  studentAge: string | number;
  track: Track;
  quranLevel: string;
  program: Program;
  format: Format;
  preferredSchedule: string;
  email: string;
  whatsapp: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

const VALID_SUBMISSION_TYPES: SubmissionType[] = [
  'Pre-Test Assessment',
  'Full Enrollment',
];
const VALID_TRACKS: Track[] = [
  'Kids & Youth (Ages 5+)',
  'Adult Beginners',
  'Sisters-Only Classes',
  'Brothers-Only Classes',
  'Families / Hifz Track',
];
const VALID_PROGRAMS: Program[] = [
  'Noorani Qaida / Foundational Arabic Reading',
  'Quran Recitation with Tajweed',
  'Hifz (Quran Memorization) & Revision',
  'Islamic Studies',
  'Arabic Language',
];
const VALID_FORMATS: Format[] = ['1-on-1', 'Small Group'];

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePayload(body: unknown): {
  data: EnrollmentPayload | null;
  errors: string[];
} {
  const errors: string[] = [];
  if (!body || typeof body !== 'object') {
    return { data: null, errors: ['Request body must be a JSON object.'] };
  }

  const b = body as Record<string, unknown>;

  if (!VALID_SUBMISSION_TYPES.includes(b.submissionType as SubmissionType)) {
    errors.push(`submissionType must be one of: ${VALID_SUBMISSION_TYPES.join(', ')}`);
  }
  if (!b.studentName || typeof b.studentName !== 'string' || b.studentName.trim().length < 2) {
    errors.push('studentName is required (minimum 2 characters).');
  }
  const age = Number(b.studentAge);
  if (isNaN(age) || age < 5) {
    errors.push('studentAge must be a number 5 or above.');
  }
  if (!VALID_TRACKS.includes(b.track as Track)) {
    errors.push(`track must be one of: ${VALID_TRACKS.join(', ')}`);
  }
  if (!b.quranLevel || typeof b.quranLevel !== 'string' || b.quranLevel.trim().length < 1) {
    errors.push('quranLevel is required.');
  }
  if (!VALID_PROGRAMS.includes(b.program as Program)) {
    errors.push(`program must be one of: ${VALID_PROGRAMS.join(', ')}`);
  }
  if (!VALID_FORMATS.includes(b.format as Format)) {
    errors.push(`format must be one of: ${VALID_FORMATS.join(', ')}`);
  }
  if (!b.preferredSchedule || typeof b.preferredSchedule !== 'string' || b.preferredSchedule.trim().length < 2) {
    errors.push('preferredSchedule is required.');
  }
  if (!b.email || !validateEmail(String(b.email))) {
    errors.push('email must be a valid email address.');
  }
  if (!b.whatsapp || typeof b.whatsapp !== 'string' || b.whatsapp.trim().length < 7) {
    errors.push('whatsapp number is required.');
  }

  if (errors.length > 0) return { data: null, errors };

  return {
    data: {
      submissionType: b.submissionType as SubmissionType,
      studentName: (b.studentName as string).trim(),
      studentAge: age,
      track: b.track as Track,
      quranLevel: (b.quranLevel as string).trim(),
      program: b.program as Program,
      format: b.format as Format,
      preferredSchedule: (b.preferredSchedule as string).trim(),
      email: (b.email as string).trim().toLowerCase(),
      whatsapp: (b.whatsapp as string).trim(),
    },
    errors: [],
  };
}

// ─── WhatsApp URL Builder ─────────────────────────────────────────────────────

function buildWhatsAppUrl(payload: EnrollmentPayload): string {
  const text = [
    `Assalamu Alaikum! 🕌`,
    ``,
    `*${payload.submissionType} — Daru-l-Amni Institute*`,
    ``,
    `👤 *Student:* ${payload.studentName} (Age ${payload.studentAge})`,
    `🎯 *Track:* ${payload.track}`,
    `📖 *Program:* ${payload.program}`,
    `🎓 *Format:* ${payload.format} via Google Meet`,
    `📅 *Preferred Schedule (WAT):* ${payload.preferredSchedule}`,
    `📿 *Current Quran Level:* ${payload.quranLevel}`,
    `📧 *Email:* ${payload.email}`,
    ``,
    `Please confirm my application. JazakumuLlahu Khairan.`,
  ].join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// ─── POST Handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  // 1. Parse body
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body.' },
      { status: 400 }
    );
  }

  // 2. Validate
  const { data, errors } = validatePayload(rawBody);
  if (!data) {
    return NextResponse.json(
      { success: false, errors },
      { status: 400 }
    );
  }

  // 3. Build WhatsApp URL
  const whatsappUrl = buildWhatsAppUrl(data);

  // 4. Build email HTML
  const studentHtml = buildStudentEmail(data, whatsappUrl);
  const adminHtml = buildAdminEmail(data, whatsappUrl);

  // 5. Fire both emails concurrently
  const [studentResult, adminResult] = await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: data.email,
      subject: `Application Received — Daru-l-Amni Institute (مَعْهَدُ دَارِ الأَمْنِ)`,
      html: studentHtml,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      reply_to: data.email,
      subject: `[New ${data.submissionType}] ${data.studentName} — ${data.program} (${data.track})`,
      html: adminHtml,
    }),
  ]);

  // 6. Evaluate results — admin email is the critical one
  const adminOk =
    adminResult.status === 'fulfilled' && !adminResult.value.error;
  const studentOk =
    studentResult.status === 'fulfilled' && !studentResult.value.error;

  // Log any failures server-side
  if (!adminOk) {
    const reason =
      adminResult.status === 'rejected'
        ? adminResult.reason
        : adminResult.value.error;
    console.error('[Daru-l-Amni] Admin email failed:', reason);
  }
  if (!studentOk) {
    const reason =
      studentResult.status === 'rejected'
        ? studentResult.reason
        : studentResult.value.error;
    console.warn('[Daru-l-Amni] Student receipt email failed (sandbox?):', reason);
  }

  // Return success if admin email went through (student email may be sandbox-limited before domain verification)
  if (adminOk) {
    return NextResponse.json(
      {
        success: true,
        whatsappUrl,
        studentEmailSent: studentOk,
        message: 'Application received. Admissions team has been notified.',
      },
      { status: 200 }
    );
  }

  // If only student email worked, still helpful
  if (studentOk) {
    return NextResponse.json(
      {
        success: true,
        whatsappUrl,
        studentEmailSent: true,
        message: 'Application received. Please complete confirmation via WhatsApp.',
      },
      { status: 200 }
    );
  }

  // Both failed — 500
  return NextResponse.json(
    {
      success: false,
      whatsappUrl, // still return so frontend can show the WhatsApp CTA
      error:
        'Email delivery failed. Please use the WhatsApp link to confirm your application directly.',
    },
    { status: 500 }
  );
}
