#!/usr/bin/env python3
"""
email_service.py — Daru-l-Amni Institute
Handles Resend transactional email via Python's urllib (no extra deps needed).
Sends student confirmation + admissions notification concurrently.
"""

import os
import json
import urllib.request
import urllib.error
import urllib.parse
import threading
from datetime import datetime, timezone, timedelta

# ─── Config ───────────────────────────────────────────────────────────────────

RESEND_API_KEY  = os.environ.get("RESEND_API_KEY", "")
RESEND_FROM     = os.environ.get("RESEND_FROM_EMAIL",
                                  "Daru-l-Amni Institute <onboarding@resend.dev>")
ADMIN_EMAIL     = os.environ.get("ADMIN_EMAIL", "admissions@darulamni.com")
WA_NUMBER       = os.environ.get("NEXT_PUBLIC_WHATSAPP_NUMBER", "2348168599819")
RESEND_ENDPOINT = "https://api.resend.com/emails"

# WAT = UTC+1
WAT = timezone(timedelta(hours=1))


def _wat_now() -> str:
    return datetime.now(WAT).strftime("%A, %d %B %Y — %I:%M %p WAT")


def _esc(s: str) -> str:
    return (s.replace("&", "&amp;")
             .replace("<", "&lt;")
             .replace(">", "&gt;")
             .replace('"', "&quot;"))


# ─── WhatsApp URL ─────────────────────────────────────────────────────────────

def build_whatsapp_url(payload: dict) -> str:
    lines = [
        "Assalamu Alaikum! 🕌",
        "",
        f"*{payload['submissionType']} — Daru-l-Amni Institute*",
        "",
        f"👤 *Student:* {payload['studentName']} (Age {payload['studentAge']})",
        f"🎯 *Track:* {payload['track']}",
        f"📖 *Program:* {payload['program']}",
        f"🎓 *Format:* {payload['format']} via Google Meet",
        f"📅 *Preferred Schedule (WAT):* {payload['preferredSchedule']}",
        f"📿 *Current Quran Level:* {payload['quranLevel']}",
        f"📧 *Email:* {payload['email']}",
        "",
        "Please confirm my application. JazakumuLlahu Khairan.",
    ]
    text = "\n".join(lines)
    return f"https://wa.me/{WA_NUMBER}?text={urllib.parse.quote(text)}"


# ─── Email HTML builders ──────────────────────────────────────────────────────

def _build_student_html(p: dict, wa_url: str) -> str:
    is_assessment = p["submissionType"] == "Pre-Test Assessment"
    badge_color   = ("#fff7ed", "#f5820d44", "#ea580c") if is_assessment \
                    else ("#ebf4f0", "#0D473444", "#0D4734")
    badge_text    = "📝 Assessment Scheduled" if is_assessment else "✅ Enrollment Application Received"

    rows = "".join(f"""
      <tr>
        <td style="padding:9px 12px;background:#f9fdf9;font-size:12px;font-weight:600;
                   color:#0D4734;width:40%;border-bottom:1px solid #ebf4f0;vertical-align:top;">
          {icon} &nbsp;{label}
        </td>
        <td style="padding:9px 12px;font-size:13px;color:#2d3e35;
                   border-bottom:1px solid #ebf4f0;vertical-align:top;">
          {_esc(val)}
        </td>
      </tr>"""
      for icon, label, val in [
          ("👤", "Student Name",          f"{p['studentName']} (Age {p['studentAge']})"),
          ("🎯", "Learning Track",         p["track"]),
          ("📖", "Program",               p["program"]),
          ("🎓", "Class Format",          f"{p['format']} via Google Meet"),
          ("📅", "Preferred Schedule",     p["preferredSchedule"]),
          ("📿", "Current Quran Level",    p["quranLevel"]),
          ("📧", "Contact Email",          p["email"]),
          ("💬", "WhatsApp",              p["whatsapp"]),
      ])

    sisters_note = (
        "<li>🔒 <strong>Sisters-only</strong> track: Female instructor guaranteed</li>"
        if "Sisters" in p.get("track", "") else ""
    )

    return f"""<!DOCTYPE html>
<html lang="en" dir="ltr">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Application Received — Daru-l-Amni Institute</title></head>
<body style="margin:0;padding:0;background:#f0f4f1;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2a1f;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f1;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0"
  style="max-width:600px;width:100%;background:#fff;border-radius:16px;overflow:hidden;
         box-shadow:0 4px 24px rgba(0,0,0,0.08);">

  <!-- HEADER -->
  <tr><td style="background:linear-gradient(135deg,#083325,#0D4734 60%,#1E6B52);
                 padding:40px 32px 32px;text-align:center;">
    <div style="display:inline-block;width:72px;height:72px;border-radius:50%;
                background:rgba(255,255,255,0.12);border:2px solid rgba(197,160,89,0.5);
                line-height:72px;text-align:center;margin-bottom:16px;font-size:28px;">📖</div>
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:700;color:#fff;">
      Daru-l-Amni Institute
    </h1>
    <p style="margin:0 0 4px;font-size:17px;font-weight:600;color:#f6d589;
              direction:rtl;font-family:'Traditional Arabic',serif;line-height:1.7;">
      مَعْهَدُ دَارِ الأَمْنِ لِتَحْفِيظِ الْقُرْآنِ وَالسُّنَّةِ
    </p>
    <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.6);
              letter-spacing:1.2px;text-transform:uppercase;">
      Qur'an &amp; Sunnah Memorisation • darulamni.com
    </p>
  </td></tr>

  <!-- GREETING -->
  <tr><td style="padding:32px 32px 0;text-align:center;">
    <p style="margin:0 0 8px;font-size:16px;font-weight:600;color:#0D4734;">
      Assalamu Alaikum wa Rahmatullahi wa Barakatuh 🕌
    </p>
    <p style="margin:0;font-size:14px;color:#4a5e52;line-height:1.6;">
      Dear <strong>{_esc(p["studentName"])}</strong> (or parent/guardian),<br/>
      Alhamdulillah — your <strong>{_esc(p["submissionType"])}</strong> has been received.
      Our admissions team will contact you within <strong>24–48 hours (WAT)</strong>.
    </p>
  </td></tr>

  <!-- BADGE -->
  <tr><td style="padding:20px 32px 0;text-align:center;">
    <span style="display:inline-block;padding:8px 20px;border-radius:999px;
                 background:{badge_color[0]};border:1px solid {badge_color[1]};
                 color:{badge_color[2]};font-size:12px;font-weight:700;
                 text-transform:uppercase;letter-spacing:0.5px;">
      {badge_text}
    </span>
  </td></tr>

  <!-- SUMMARY -->
  <tr><td style="padding:24px 32px;">
    <h2 style="margin:0 0 16px;font-size:14px;font-weight:700;color:#0D4734;
               text-transform:uppercase;letter-spacing:0.8px;
               border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
      Application Summary
    </h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      {rows}
    </table>
  </td></tr>

  <!-- HOW IT WORKS -->
  <tr><td style="padding:0 32px 24px;">
    <div style="background:#ebf4f0;border-radius:12px;padding:20px;border-left:4px solid #0D4734;">
      <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0D4734;">
        📲 How Your Classes Work
      </p>
      <ul style="margin:0;padding-left:20px;font-size:13px;color:#4a5e52;line-height:1.7;">
        <li>All sessions are conducted <strong>live via Google Meet</strong></li>
        <li>Classes run on <strong>West Africa Time (WAT / UTC+1)</strong></li>
        <li>You will receive a Google Meet link before each session</li>
        <li>Progress is tracked and shared with parents after each class</li>
        {sisters_note}
      </ul>
    </div>
  </td></tr>

  <!-- WHATSAPP CTA -->
  <tr><td style="padding:0 32px 32px;text-align:center;">
    <p style="margin:0 0 16px;font-size:13px;color:#4a5e52;">
      To <strong>confirm your application instantly</strong>, click below.
      It will open WhatsApp with your details pre-filled — just press Send.
    </p>
    <a href="{_esc(wa_url)}"
       style="display:inline-block;padding:16px 36px;
              background:linear-gradient(135deg,#25D366,#1EBE5D);
              color:#fff;text-decoration:none;border-radius:12px;
              font-weight:700;font-size:15px;letter-spacing:0.2px;
              box-shadow:0 4px 12px rgba(37,211,102,0.35);">
      💬 &nbsp; Complete Confirmation on WhatsApp
    </a>
    <p style="margin:12px 0 0;font-size:11px;color:#9aafa1;">
      Or WhatsApp us directly at +2348168599819
    </p>
  </td></tr>

  <!-- ARABIC CLOSING -->
  <tr><td style="padding:0 32px 24px;text-align:center;">
    <p style="margin:0;font-size:18px;font-weight:600;color:#0D4734;
              direction:rtl;font-family:'Traditional Arabic',serif;line-height:1.8;">
      جَزَاكُمُ اللهُ خَيْرًا
    </p>
    <p style="margin:4px 0 0;font-size:12px;color:#9aafa1;font-style:italic;">
      May Allah reward you with goodness.
    </p>
  </td></tr>

  <!-- FOOTER -->
  <tr><td style="background:#083325;padding:24px 32px;text-align:center;">
    <p style="margin:0 0 6px;font-size:12px;color:rgba(255,255,255,0.7);line-height:1.6;">
      <strong style="color:#f6d589;">Daru-l-Amni Institute for Qur'an and Sunnah Memorisation</strong><br/>
      darulamni.com &nbsp;•&nbsp; admissions@darulamni.com &nbsp;•&nbsp; +234 816 859 9819
    </p>
    <p style="margin:8px 0 0;font-size:10px;color:rgba(255,255,255,0.4);">
      You received this email because you submitted an application via darulamni.com.<br/>
      © {datetime.now(WAT).year} Daru-l-Amni Institute. All rights reserved.
    </p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>"""


def _build_admin_html(p: dict, wa_url: str) -> str:
    submitted_at = _wat_now()
    # WhatsApp link to reach applicant
    admin_wa_text = urllib.parse.quote(
        f"Assalamu Alaikum {p['studentName']}! This is Daru-l-Amni Institute. "
        f"We received your {p['submissionType']} and would like to confirm the details. "
        f"JazakumuLlahu Khairan."
    )
    clean_wa = "".join(c for c in p["whatsapp"] if c.isdigit())
    reach_url = f"https://wa.me/{clean_wa}?text={admin_wa_text}"
    badge_bg  = "#f5820d" if p["submissionType"] == "Pre-Test Assessment" else "#1E6B52"
    badge_txt = "📝 Assessment" if p["submissionType"] == "Pre-Test Assessment" else "✅ Enrollment"

    student_rows = "".join(f"""
      <tr>
        <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#4a5e52;
                   width:38%;border-bottom:1px solid #f0f4f1;background:#fafcfb;
                   vertical-align:top;">{label}</td>
        <td style="padding:9px 12px;font-size:13px;color:#1a2a1f;
                   border-bottom:1px solid #f0f4f1;vertical-align:top;">{_esc(val)}</td>
      </tr>"""
      for label, val in [
          ("Student Name",         f"{p['studentName']} (Age {p['studentAge']})"),
          ("Learning Track",       p["track"]),
          ("Program Applied For",  p["program"]),
          ("Class Format",         f"{p['format']} via Google Meet"),
          ("Preferred Schedule",   p["preferredSchedule"]),
          ("Current Quran Level",  p["quranLevel"]),
      ])

    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><title>[New {_esc(p["submissionType"])}] {_esc(p["studentName"])}</title></head>
<body style="margin:0;padding:0;background:#f4f7f5;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2a1f;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f5;padding:24px 16px;">
<tr><td align="center">
<table width="620" cellpadding="0" cellspacing="0"
  style="max-width:620px;width:100%;background:#fff;border-radius:12px;overflow:hidden;
         box-shadow:0 2px 16px rgba(0,0,0,0.07);">

  <!-- HEADER -->
  <tr><td style="background:#083325;padding:28px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td>
        <p style="margin:0 0 2px;font-size:11px;color:rgba(255,255,255,0.5);
                  text-transform:uppercase;letter-spacing:1px;">
          Daru-l-Amni Institute — Admissions Portal
        </p>
        <h1 style="margin:0;font-size:20px;font-weight:700;color:#fff;">
          🆕 New {_esc(p["submissionType"])}
        </h1>
        <p style="margin:4px 0 0;font-size:13px;color:#f6d589;font-weight:600;">
          {_esc(p["studentName"])} &nbsp;•&nbsp; {_esc(p["program"])}
        </p>
      </td>
      <td align="right" style="vertical-align:top;">
        <span style="display:inline-block;padding:6px 14px;border-radius:999px;
                     background:{badge_bg};color:#fff;font-size:11px;font-weight:700;
                     text-transform:uppercase;letter-spacing:0.5px;">
          {badge_txt}
        </span>
      </td>
    </tr></table>
  </td></tr>

  <!-- QUICK ACTIONS -->
  <tr><td style="background:#ebf4f0;padding:16px 32px;">
    <p style="margin:0 0 10px;font-size:12px;color:#0D4734;font-weight:600;">
      ⚡ Quick Actions — Respond immediately:
    </p>
    <a href="{_esc(reach_url)}"
       style="display:inline-block;margin-right:8px;padding:10px 20px;
              background:#25D366;color:#fff;text-decoration:none;
              border-radius:8px;font-size:12px;font-weight:700;">
      💬 WhatsApp {_esc(p["studentName"])}
    </a>
    <a href="mailto:{_esc(p["email"])}"
       style="display:inline-block;padding:10px 20px;background:#0D4734;color:#fff;
              text-decoration:none;border-radius:8px;font-size:12px;font-weight:700;">
      ✉️ Reply by Email
    </a>
  </td></tr>

  <!-- STUDENT DETAILS -->
  <tr><td style="padding:28px 32px 8px;">
    <h2 style="margin:0 0 16px;font-size:13px;font-weight:700;color:#0D4734;
               text-transform:uppercase;letter-spacing:0.8px;
               border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
      Student Details
    </h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      {student_rows}
    </table>
  </td></tr>

  <!-- CONTACT INFO -->
  <tr><td style="padding:16px 32px 8px;">
    <h2 style="margin:0 0 16px;font-size:13px;font-weight:700;color:#0D4734;
               text-transform:uppercase;letter-spacing:0.8px;
               border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
      Contact Information
    </h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#4a5e52;
                   width:38%;border-bottom:1px solid #f0f4f1;background:#fafcfb;">Email</td>
        <td style="padding:9px 12px;font-size:13px;border-bottom:1px solid #f0f4f1;">
          <a href="mailto:{_esc(p["email"])}" style="color:#0D4734;">{_esc(p["email"])}</a>
        </td>
      </tr>
      <tr>
        <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#4a5e52;
                   background:#fafcfb;">WhatsApp</td>
        <td style="padding:9px 12px;font-size:13px;">
          <a href="{_esc(reach_url)}" style="color:#25D366;font-weight:700;">
            {_esc(p["whatsapp"])}
          </a>
        </td>
      </tr>
    </table>
  </td></tr>

  <!-- WHATSAPP URL PREVIEW -->
  <tr><td style="padding:16px 32px 28px;">
    <h2 style="margin:0 0 12px;font-size:13px;font-weight:700;color:#0D4734;
               text-transform:uppercase;letter-spacing:0.8px;
               border-bottom:2px solid #ebf4f0;padding-bottom:8px;">
      Student's WhatsApp Confirmation URL
    </h2>
    <div style="background:#f9fdf9;border:1px solid #d0e8da;border-radius:8px;
                padding:12px 14px;font-size:11px;color:#4a5e52;word-break:break-all;">
      <a href="{_esc(wa_url)}" style="color:#0D4734;">{_esc(wa_url)}</a>
    </div>
  </td></tr>

  <!-- META -->
  <tr><td style="background:#f4f7f5;padding:16px 32px;border-top:1px solid #e0ede5;">
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:11px;color:#8aad96;">
        📅 Submitted: {_esc(submitted_at)}<br/>
        🌐 Via: darulamni.com enrollment portal
      </td>
      <td align="right" style="font-size:11px;color:#8aad96;">
        Daru-l-Amni Institute<br/>
        admissions@darulamni.com
      </td>
    </tr></table>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>"""


# ─── Resend HTTP Call ─────────────────────────────────────────────────────────

def _send_via_resend(to: str, subject: str, html: str, reply_to: str | None = None) -> dict:
    """
    POST to Resend's REST API using stdlib urllib only.
    Returns {"ok": True, "id": "..."} or {"ok": False, "error": "..."}.
    """
    if not RESEND_API_KEY or RESEND_API_KEY == "re_your_api_key_here":
        return {"ok": False, "error": "RESEND_API_KEY not configured"}

    payload: dict = {
        "from":    RESEND_FROM,
        "to":      [to],
        "subject": subject,
        "html":    html,
    }
    if reply_to:
        payload["reply_to"] = reply_to

    body = json.dumps(payload).encode("utf-8")
    req  = urllib.request.Request(
        RESEND_ENDPOINT,
        data=body,
        headers={
            "Authorization": f"Bearer {RESEND_API_KEY}",
            "Content-Type":  "application/json",
            "User-Agent":    "Daru-l-Amni-Server/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return {"ok": True, "id": data.get("id", "")}
    except urllib.error.HTTPError as e:
        body_err = e.read().decode("utf-8", errors="ignore")
        return {"ok": False, "error": f"HTTP {e.code}: {body_err}"}
    except Exception as exc:
        return {"ok": False, "error": str(exc)}


# ─── Public API ───────────────────────────────────────────────────────────────

def send_enrollment_emails(payload: dict) -> tuple[dict, dict, str]:
    """
    Concurrently send student confirmation + admin notification.
    Returns (student_result, admin_result, whatsapp_url).
    """
    wa_url        = build_whatsapp_url(payload)
    student_html  = _build_student_html(payload, wa_url)
    admin_html    = _build_admin_html(payload, wa_url)

    student_result: dict = {}
    admin_result: dict   = {}

    def send_student():
        nonlocal student_result
        student_result = _send_via_resend(
            to      = payload["email"],
            subject = "Application Received — Daru-l-Amni Institute (مَعْهَدُ دَارِ الأَمْنِ)",
            html    = student_html,
        )

    def send_admin():
        nonlocal admin_result
        admin_result = _send_via_resend(
            to       = ADMIN_EMAIL,
            subject  = f"[New {payload['submissionType']}] {payload['studentName']} — {payload['program']} ({payload['track']})",
            html     = admin_html,
            reply_to = payload["email"],
        )

    t1 = threading.Thread(target=send_student)
    t2 = threading.Thread(target=send_admin)
    t1.start(); t2.start()
    t1.join();  t2.join()

    return student_result, admin_result, wa_url


# ─── Validation ───────────────────────────────────────────────────────────────

VALID_SUBMISSION_TYPES = {"Pre-Test Assessment", "Full Enrollment"}


def validate_enrollment(data: dict) -> list[str]:
    errors = []
    if data.get("submissionType") not in VALID_SUBMISSION_TYPES:
        errors.append("submissionType must be 'Pre-Test Assessment' or 'Full Enrollment'")
    name = str(data.get("studentName", "")).strip()
    if len(name) < 2:
        errors.append("studentName is required (minimum 2 characters)")
    try:
        age = int(data.get("studentAge", 0))
        if age < 5:
            errors.append("studentAge must be 5 or above")
    except (ValueError, TypeError):
        errors.append("studentAge must be a valid number")
    if not str(data.get("track", "")).strip():
        errors.append("track is required")
    if not str(data.get("quranLevel", "")).strip():
        errors.append("quranLevel is required")
    if not str(data.get("program", "")).strip():
        errors.append("program is required")
    if not str(data.get("format", "")).strip():
        errors.append("format is required")
    if not str(data.get("preferredSchedule", "")).strip():
        errors.append("preferredSchedule is required")
    email = str(data.get("email", "")).strip()
    if "@" not in email or "." not in email.split("@")[-1]:
        errors.append("email must be a valid email address")
    if len(str(data.get("whatsapp", "")).strip()) < 7:
        errors.append("whatsapp number is required")
    return errors
