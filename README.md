# Daru-l-Amni Institute for Qur’an and Sunnah Memorisation
> **Arabic:** مَعْهَدُ دَارِ الأَمْنِ لِتَحْفِيظِ القُرْآن والسُنَّة  
> **Official Domain:** [darulamni.com](https://darulamni.com)  
> **Admissions WhatsApp:** [+234 816 859 9819](https://wa.me/2348168599819)

A responsive, high-performance, culturally aligned web application for **Daru-l-Amni Institute**, modeled after the academic credibility, structured program hierarchy, and welcoming onboarding flow of leading Islamic institutes (such as `kiu.org` and `al-baseerah.org`).

---

## 🕌 Key Features & Cultural Compliance

1. **Strict Visual Modesty Standard:**
   - Zero photographs depicting female students or female instructors.
   - Elegant Islamic geometric motifs (Girih, 8-point and 12-point stars, subtle rosettes) and refined Quranic calligraphy.
   - Dedicated Sisters-Only sanctuary track guarantee with verified female teachers.

2. **4-Step Student Conversion Funnel:**
   - **Step 1: Book Free Pre-Test / Placement Assessment** (15-min Google Meet evaluation of reading/Tajweed level).
   - **Step 2: Transparent Curriculum & Fee Comparison** (1-on-1 Personalized vs. Small Group Cohorts).
   - **Step 3: Interactive Registration Form** (Pre-test or Full Enrollment).
   - **Step 4: Instant WhatsApp Confirmation** (`wa.me/2348168599819` deep-link prefilled payload with applicant details) + persistent floating WhatsApp widget.

3. **Timezone Localization & WAT Scheduling:**
   - Base operating schedule: **West Africa Time (WAT / UTC+1)**.
   - Client-side automatic timezone detection converts WAT class times into the applicant's local time (UK GMT/BST, North America EST/CST, Gulf, Europe, etc.).

4. **Curriculum Grid (1-on-1 and Small Group Options):**
   - Noorani Qaida & Foundational Arabic Reading
   - Quran Recitation with Tajweed
   - Hifz (Quran Memorization) & Disciplined Revision (Sabaq, Sabaqi, Manzil)
   - Islamic Studies (Aqeedah, Fiqh, Seerah, Adab)
   - Arabic Language (Conversational & Classical)

5. **Verified Student & Parent Reviews:**
   - **Ummu Habeeb (Birmingham, UK)**
   - **Mum Muhammad (UK)**
   - **Kareem Uthman (Nigeria)** with Arabic closing (*جزاكم الله خير الجزاء*).

---

## 🎨 Color Token Architecture

The color system is organized into semantic CSS variables and Tailwind tokens for instant fine-tuning once the final logo image is supplied:

```css
:root {
  --color-primary: #0D4734;          /* Deep Forest Emerald / Quranic Green */
  --color-primary-hover: #083325;    /* Darkened Emerald */
  --color-primary-light: #EBF4F0;    /* Light Emerald Tint */
  
  --color-secondary: #C5A059;        /* Warm Academic Gold / Sand Bronze */
  --color-secondary-hover: #AF8B45;  /* Rich Antique Gold */
  --color-secondary-light: #FAF6EE;  /* Warm Champagne Tint */

  --color-accent: #1E6B52;           /* Sea Emerald */
  --color-surface: #F9FBF9;          /* Soft Alabaster Surface */
  --color-surface-card: #FFFFFF;     /* Pure Card White */
  
  --color-whatsapp: #25D366;         /* Official WhatsApp Green */
}
```

### Adding Your Official Logo:
Drop your logo file into `assets/images/logo.png` (or `.svg`) and update the `src` attribute in the header of `index.html`.

---

## 🚀 Running the Application Locally

Since Python 3.12 is installed on Windows, you can start the local development server immediately with:

```powershell
python server.py
```
Then open [http://localhost:3000](http://localhost:3000) in your browser.

Alternatively, you can open `index.html` directly in any modern web browser (Google Chrome, Edge, Safari, Firefox).

---

## 📁 File Structure

```
Daru-l-Amn_Website_Project/
├── index.html                    # Responsive semantic single-page web app
├── server.py                     # Python preview server on port 3000
├── README.md                     # Documentation
├── css/
│   ├── style.css                 # CSS tokens, typography, animations, scrollbars
│   └── patterns.css              # Custom geometric Islamic vector backgrounds & rosettes
├── js/
│   ├── app.js                    # Mobile drawer, FAQ accordion, testimonials, sticky header
│   ├── modal.js                  # Pre-Test & Enrollment modal tabs, validation & submission
│   ├── timezone.js               # WAT (UTC+1) timezone converter & local timezone detector
│   └── whatsapp.js               # Admissions WhatsApp deep-link URL generator
└── assets/
    ├── images/
    │   ├── logo-placeholder.svg  # Custom Daru-l-Amni bilingual emblem in SVG
    │   └── pattern-rosette.svg   # Islamic 12-point star rosette vector
    └── data/
        └── programs.json         # Structured course data, syllabus points, and pricing
```
