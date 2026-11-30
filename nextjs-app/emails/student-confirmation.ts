/**
 * emails/student-confirmation.ts
 * Daru-l-Amni Institute — Student / Parent Confirmation Email
 *
 * Returns a fully inline-CSS, responsive HTML string ready for
 * Resend (or any transactional email provider).
 */
import type { EnrollmentPayload } from '@/app/api/enroll/route';

export function buildStudentEmail(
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

  const isAssessment = submissionType === 'Pre-Test Assessment';

  return /* html */ `
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Application Received — Daru-l-Amni Institute</title>
</head>
<body style="margin:0;padding:0;background:#f0f4f1;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2a1f;">

  <!-- Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
         style="background:#f0f4f1;padding:32px 16px;">
    <tr><td align="center">

      <!-- Card -->
      <table width="600" cellpadding="0" cellspacing="0" role="presentation"
             style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;
                    overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- ── HEADER ── -->
        <tr>
          <td style="background:linear-gradient(135deg,#083325 0%,#0D4734 60%,#1E6B52 100%);
                     padding:40px 32px 32px;text-align:center;">

            <!-- Logo placeholder ring -->
            <div style="display:inline-block;width:72px;height:72px;border-radius:50%;
                        background:rgba(255,255,255,0.12);border:2px solid rgba(197,160,89,0.5);
                        line-height:72px;text-align:center;margin-bottom:16px;font-size:28px;">
              📖
            </div>

            <!-- English title -->
            <h1 style="margin:0 0 6px;font-size:22px;font-weight:700;color:#ffffff;
                       letter-spacing:-0.3px;line-height:1.3;">
              Daru-l-Amni Institute
            </h1>

            <!-- Arabic title -->
            <p style="margin:0 0 4px;font-size:17px;font-weight:600;color:#f6d589;
                      direction:rtl;font-family:'Traditional Arabic','Amiri',serif;
                      line-height:1.7;">
              مَعْهَدُ دَارِ الأَمْنِ لِتَحْفِيظِ الْقُرْآنِ وَالسُّنَّةِ
            </p>

            <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.65);
                      letter-spacing:1.2px;text-transform:uppercase;">
              Qur'an &amp; Sunnah Memorisation • darulamni.com
            </p>
          </td>
        </tr>

        <!-- ── GREETING ── -->
        <tr>
          <td style="padding:32px 32px 0;text-align:center;">
            <p style="margin:0 0 8px;font-size:16px;font-weight:600;color:#0D4734;">
              Assalamu Alaikum wa Rahmatullahi wa Barakatuh 🕌
            </p>
            <p style="margin:0;font-size:14px;color:#4a5e52;line-height:1.6;">
              Dear <strong>${escHtml(studentName)}</strong> (or parent/guardian),<br/>
              Alhamdulillah — we have successfully received your
              <strong>${escHtml(submissionType)}</strong> for
              <strong>Daru-l-Amni Institute</strong>.
              Our admissions team will be in touch via WhatsApp within
              <strong>24–48 hours (WAT)</strong>.
            </p>
          </td>
        </tr>

        <!-- ── STATUS BADGE ── -->
        <tr>
          <td style="padding:24px 32px 0;text-align:center;">
            <span style="display:inline-block;padding:8px 20px;border-radius:999px;
                         background:${isAssessment ? '#fff7ed' : '#ebf4f0'};
                         border:1px solid ${isAssessment ? '#f5820d44' : '#0D473444'};
                         color:${isAssessment ? '#ea580c' : '#0D4734'};
                         font-size:12px;font-weight:700;letter-spacing:0.5px;
                         text-transform:uppercase;">
              ${isAssessment ? '📝 Assessment Scheduled' : '✅ Enrollment Application Received'}
            </span>
          </td>
        </tr>

        <!-- ── SUMMARY TABLE ── -->
        <tr>
          <td style="padding:24px 32px;">

            <h2 style="margin:0 0 16px;font-size:14px;font-weight:700;color:#0D4734;
                       text-transform:uppercase;letter-spacing:0.8px;
                       border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
              Application Summary
            </h2>

            <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                   style="border-collapse:collapse;">
              ${summaryRow('👤', 'Student Name', `${escHtml(studentName)} (Age ${studentAge})`)}
              ${summaryRow('🎯', 'Learning Track', escHtml(track))}
              ${summaryRow('📖', 'Program', escHtml(program))}
              ${summaryRow('🎓', 'Class Format', `${escHtml(format)} via Google Meet`)}
              ${summaryRow('📅', 'Preferred Schedule (WAT)', escHtml(preferredSchedule))}
              ${summaryRow('📿', 'Current Quran Level', escHtml(quranLevel))}
              ${summaryRow('📧', 'Contact Email', escHtml(email))}
              ${summaryRow('💬', 'WhatsApp', escHtml(whatsapp))}
            </table>

          </td>
        </tr>

        <!-- ── HOW CLASSES WORK ── -->
        <tr>
          <td style="padding:0 32px 24px;">
            <div style="background:#ebf4f0;border-radius:12px;padding:20px;
                        border-left:4px solid #0D4734;">
              <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0D4734;">
                📲 How Your Classes Work
              </p>
              <ul style="margin:0;padding-left:20px;font-size:13px;color:#4a5e52;
                         line-height:1.7;">
                <li>All sessions are conducted <strong>live via Google Meet</strong></li>
                <li>Classes run on <strong>West Africa Time (WAT / UTC+1)</strong></li>
                <li>You will receive a Google Meet link before each session</li>
                <li>Progress is tracked and shared with parents after each class</li>
                ${track.includes('Sisters') ? '<li>🔒 <strong>Sisters-only</strong> track: Female instructor guaranteed</li>' : ''}
              </ul>
            </div>
          </td>
        </tr>

        <!-- ── WHATSAPP CTA ── -->
        <tr>
          <td style="padding:0 32px 32px;text-align:center;">
            <p style="margin:0 0 16px;font-size:13px;color:#4a5e52;">
              To <strong>confirm your application instantly</strong>, click the button below.
              It will open WhatsApp with your details pre-filled — just press Send.
            </p>
            <a href="${escHtml(whatsappUrl)}"
               style="display:inline-block;padding:16px 36px;
                      background:linear-gradient(135deg,#25D366,#1EBE5D);
                      color:#ffffff;text-decoration:none;border-radius:12px;
                      font-weight:700;font-size:15px;letter-spacing:0.2px;
                      box-shadow:0 4px 12px rgba(37,211,102,0.35);">
              💬 &nbsp; Complete Confirmation on WhatsApp
            </a>
            <p style="margin:12px 0 0;font-size:11px;color:#9aafa1;">
              Or WhatsApp us directly at +2348168599819
            </p>
          </td>
        </tr>

        <!-- ── ARABIC CLOSING ── -->
        <tr>
          <td style="padding:0 32px 24px;text-align:center;">
            <p style="margin:0;font-size:18px;font-weight:600;color:#0D4734;
                      direction:rtl;font-family:'Traditional Arabic','Amiri',serif;
                      line-height:1.8;">
              جَزَاكُمُ اللهُ خَيْرًا
            </p>
            <p style="margin:4px 0 0;font-size:12px;color:#9aafa1;font-style:italic;">
              May Allah reward you with goodness.
            </p>
          </td>
        </tr>

        <!-- ── FOOTER ── -->
        <tr>
          <td style="background:#083325;padding:24px 32px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:rgba(255,255,255,0.7);
                      line-height:1.6;">
              <strong style="color:#f6d589;">Daru-l-Amni Institute for Qur'an and Sunnah Memorisation</strong><br/>
              darulamni.com &nbsp;•&nbsp; admissions@darulamni.com &nbsp;•&nbsp; +234 816 859 9819
            </p>
            <p style="margin:8px 0 0;font-size:10px;color:rgba(255,255,255,0.4);">
              You received this email because you submitted an application via darulamni.com.<br/>
              © ${new Date().getFullYear()} Daru-l-Amni Institute. All rights reserved.
            </p>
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

function summaryRow(icon: string, label: string, value: string): string {
  return /* html */ `
    <tr>
      <td style="padding:10px 12px;background:#f9fdf9;border-radius:8px;
                 font-size:12px;font-weight:600;color:#0D4734;width:40%;
                 vertical-align:top;border-bottom:1px solid #ebf4f0;">
        ${icon} &nbsp;${label}
      </td>
      <td style="padding:10px 12px;font-size:13px;color:#2d3e35;
                 vertical-align:top;border-bottom:1px solid #ebf4f0;">
        ${value}
      </td>
    </tr>`;
}
