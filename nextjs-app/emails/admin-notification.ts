/**
 * emails/admin-notification.ts
 * Daru-l-Amni Institute — Admissions Staff Notification Email
 *
 * Sent to ADMIN_EMAIL with full applicant details and a one-click
 * WhatsApp reply link to contact the student/parent instantly.
 */
import type { EnrollmentPayload } from '@/app/api/enroll/route';

export function buildAdminEmail(
  payload: EnrollmentPayload,
  whatsappUrl: string
): string {
  const {
    submissionType,
    studentName,
    studentAge,
    track,
    quranLevel,
    program,
    format,
    preferredSchedule,
    email,
    whatsapp,
  } = payload;

  const submittedAt = new Date().toLocaleString('en-NG', {
    timeZone: 'Africa/Lagos',
    dateStyle: 'full',
    timeStyle: 'short',
  });

  // Direct WhatsApp link to reach the applicant
  const reachUrl = `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Assalamu Alaikum ${studentName}! This is Daru-l-Amni Institute. We received your ${submissionType} and would like to confirm the details with you. JazakumuLlahu Khairan.`
  )}`;

  return /* html */ `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>[New ${escHtml(submissionType)}] ${escHtml(studentName)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7f5;
             font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2a1f;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
         style="background:#f4f7f5;padding:24px 16px;">
    <tr><td align="center">
      <table width="620" cellpadding="0" cellspacing="0" role="presentation"
             style="max-width:620px;width:100%;background:#fff;border-radius:12px;
                    overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.07);">

        <!-- ── HEADER ── -->
        <tr>
          <td style="background:#083325;padding:28px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <p style="margin:0 0 2px;font-size:11px;color:rgba(255,255,255,0.5);
                            text-transform:uppercase;letter-spacing:1px;">
                    Daru-l-Amni Institute — Admissions Portal
                  </p>
                  <h1 style="margin:0;font-size:20px;font-weight:700;color:#ffffff;">
                    🆕 New ${escHtml(submissionType)}
                  </h1>
                  <p style="margin:4px 0 0;font-size:13px;color:#f6d589;font-weight:600;">
                    ${escHtml(studentName)} &nbsp;•&nbsp; ${escHtml(program)}
                  </p>
                </td>
                <td align="right" style="vertical-align:top;">
                  <span style="display:inline-block;padding:6px 14px;border-radius:999px;
                               background:${submissionType === 'Pre-Test Assessment' ? '#f5820d' : '#1E6B52'};
                               color:#fff;font-size:11px;font-weight:700;
                               text-transform:uppercase;letter-spacing:0.5px;">
                    ${submissionType === 'Pre-Test Assessment' ? '📝 Assessment' : '✅ Enrollment'}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- ── QUICK ACTIONS ── -->
        <tr>
          <td style="background:#ebf4f0;padding:16px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:12px;color:#0D4734;font-weight:600;">
                  ⚡ Quick Actions — Respond immediately:
                </td>
              </tr>
              <tr>
                <td style="padding-top:10px;">
                  <a href="${escHtml(reachUrl)}"
                     style="display:inline-block;margin-right:8px;padding:10px 20px;
                            background:#25D366;color:#fff;text-decoration:none;
                            border-radius:8px;font-size:12px;font-weight:700;">
                    💬 WhatsApp ${escHtml(studentName)}
                  </a>
                  <a href="mailto:${escHtml(email)}"
                     style="display:inline-block;padding:10px 20px;
                            background:#0D4734;color:#fff;text-decoration:none;
                            border-radius:8px;font-size:12px;font-weight:700;">
                    ✉️ Reply by Email
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- ── STUDENT DETAILS ── -->
        <tr>
          <td style="padding:28px 32px 8px;">
            <h2 style="margin:0 0 16px;font-size:13px;font-weight:700;
                       color:#0D4734;text-transform:uppercase;letter-spacing:0.8px;
                       border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
              Student Details
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              ${adminRow('Student Name', `${escHtml(studentName)} (Age ${studentAge})`)}
              ${adminRow('Learning Track', escHtml(track))}
              ${adminRow('Program Applied For', escHtml(program))}
              ${adminRow('Class Format', `${escHtml(format)} via Google Meet`)}
              ${adminRow('Preferred Schedule (WAT)', escHtml(preferredSchedule))}
              ${adminRow('Current Quran Level', escHtml(quranLevel))}
            </table>
          </td>
        </tr>

        <!-- ── CONTACT INFO ── -->
        <tr>
          <td style="padding:16px 32px 8px;">
            <h2 style="margin:0 0 16px;font-size:13px;font-weight:700;
                       color:#0D4734;text-transform:uppercase;letter-spacing:0.8px;
                       border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
              Contact Information
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              ${adminRow('Email', `<a href="mailto:${escHtml(email)}" style="color:#0D4734;">${escHtml(email)}</a>`)}
              ${adminRow('WhatsApp', `<a href="${escHtml(reachUrl)}" style="color:#25D366;font-weight:700;">${escHtml(whatsapp)}</a>`)}
            </table>
          </td>
        </tr>

        <!-- ── WHATSAPP PAYLOAD PREVIEW ── -->
        <tr>
          <td style="padding:16px 32px 28px;">
            <h2 style="margin:0 0 12px;font-size:13px;font-weight:700;
                       color:#0D4734;text-transform:uppercase;letter-spacing:0.8px;
                       border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
              Student's WhatsApp Confirmation URL
            </h2>
            <div style="background:#f9fdf9;border:1px solid #d0e8da;border-radius:8px;
                        padding:12px 14px;font-size:11px;color:#4a5e52;word-break:break-all;">
              <a href="${escHtml(whatsappUrl)}" style="color:#0D4734;">${escHtml(whatsappUrl)}</a>
            </div>
          </td>
        </tr>

        <!-- ── META ── -->
        <tr>
          <td style="background:#f4f7f5;padding:16px 32px;border-top:1px solid #e0ede5;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px;color:#8aad96;">
                  📅 Submitted: ${escHtml(submittedAt)} WAT<br/>
                  🌐 Via: darulamni.com enrollment portal
                </td>
                <td align="right" style="font-size:11px;color:#8aad96;">
                  Daru-l-Amni Institute<br/>
                  admissions@darulamni.com
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>

</body>
</html>`;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function adminRow(label: string, value: string): string {
  return /* html */ `
    <tr>
      <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#4a5e52;
                 width:38%;vertical-align:top;border-bottom:1px solid #f0f4f1;
                 background:#fafcfb;">
        ${label}
      </td>
      <td style="padding:9px 12px;font-size:13px;color:#1a2a1f;
                 vertical-align:top;border-bottom:1px solid #f0f4f1;">
        ${value}
      </td>
    </tr>`;
}
