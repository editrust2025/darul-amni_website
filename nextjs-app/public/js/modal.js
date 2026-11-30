import { TimezoneManager } from './timezone.js';
import { WhatsAppService, ADMISSIONS_PHONE } from './whatsapp.js';

export const ModalManager = {
  currentTab: 'assessment', // 'assessment' or 'enrollment'
  modalEl: null,
  formEl: null,

  init() {
    this.modalEl = document.getElementById('enrollment-modal');
    this.formEl = document.getElementById('enrollment-form');

    if (!this.modalEl || !this.formEl) return;

    // Attach tab buttons
    const tabAssessmentBtn = document.getElementById('tab-assessment-btn');
    const tabEnrollmentBtn = document.getElementById('tab-enrollment-btn');

    tabAssessmentBtn?.addEventListener('click', () => this.setTab('assessment'));
    tabEnrollmentBtn?.addEventListener('click', () => this.setTab('enrollment'));

    // Close buttons
    const closeBtns = this.modalEl.querySelectorAll('[data-close-modal]');
    closeBtns.forEach(btn => btn.addEventListener('click', () => this.close()));

    // Close on overlay backdrop click
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modalEl.classList.contains('hidden')) {
        this.close();
      }
    });

    // Populate Timezone helper notice
    this.initTimezoneHelper();

    // Form submit listener
    this.formEl.addEventListener('submit', (e) => this.handleSubmit(e));

    // Global trigger buttons across page
    document.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = btn.getAttribute('data-modal-tab') || 'assessment';
        const program = btn.getAttribute('data-program');
        const format = btn.getAttribute('data-format');
        this.open(type, program, format);
      });
    });
  },

  initTimezoneHelper() {
    const tzNoticeEl = document.getElementById('tz-detected-badge');
    const timeSelect = document.getElementById('preferred-time-select');
    const userTz = TimezoneManager.getUserTimezone();
    const tzLabel = TimezoneManager.getTimezoneShortLabel(userTz);

    if (tzNoticeEl) {
      tzNoticeEl.innerHTML = `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-900 border border-emerald-200">
          <svg class="w-3.5 h-3.5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          Detected Timezone: <strong>${userTz} (${tzLabel})</strong> | Schedules in <strong>WAT (UTC+1)</strong>
        </span>
      `;
    }

    if (timeSelect) {
      // Re-label options to show local conversion alongside WAT
      const options = [
        { labelWAT: "Morning Slot: 10:00 AM WAT", hour: 10 },
        { labelWAT: "Early Afternoon: 02:00 PM WAT", hour: 14 },
        { labelWAT: "Late Afternoon: 04:30 PM WAT", hour: 16, min: 30 },
        { labelWAT: "Evening Slot: 07:00 PM WAT", hour: 19 },
        { labelWAT: "Night Slot: 09:00 PM WAT", hour: 21 },
        { labelWAT: "Weekend Morning: 09:00 AM WAT (Sat/Sun)", hour: 9 },
        { labelWAT: "Weekend Afternoon: 03:00 PM WAT (Sat/Sun)", hour: 15 }
      ];

      timeSelect.innerHTML = '<option value="">-- Select Preferred Class Time --</option>' +
        options.map(opt => {
          const helper = TimezoneManager.convertWATToLocal(opt.hour, opt.min || 0);
          const localString = helper.isSameAsWAT 
            ? `${opt.labelWAT}` 
            : `${opt.labelWAT} (≈ ${helper.localFormatted} ${helper.localZoneName} your time)`;
          return `<option value="${opt.labelWAT}">${localString}</option>`;
        }).join('');
    }
  },

  open(tab = 'assessment', programId = null, formatType = null) {
    this.setTab(tab);

    if (programId) {
      const progSelect = document.getElementById('program-select');
      if (progSelect) progSelect.value = programId;
    }

    if (formatType) {
      const formatSelect = document.getElementById('format-select');
      if (formatSelect) formatSelect.value = formatType;
    }

    // Reset confirmation screen if it was showing
    const confirmationScreen = document.getElementById('modal-confirmation-screen');
    const formContainer = document.getElementById('modal-form-container');
    if (confirmationScreen) confirmationScreen.classList.add('hidden');
    if (formContainer) formContainer.classList.remove('hidden');

    this.modalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  },

  close() {
    this.modalEl.classList.add('hidden');
    document.body.style.overflow = '';
  },

  setTab(tab) {
    this.currentTab = tab;
    const tabAssessmentBtn = document.getElementById('tab-assessment-btn');
    const tabEnrollmentBtn = document.getElementById('tab-enrollment-btn');
    const modalTitle = document.getElementById('modal-title-text');
    const submitBtn = document.getElementById('form-submit-btn');

    if (tab === 'assessment') {
      tabAssessmentBtn?.classList.add('bg-emerald-800', 'text-white', 'shadow-sm');
      tabAssessmentBtn?.classList.remove('text-emerald-900', 'hover:bg-emerald-50');
      
      tabEnrollmentBtn?.classList.remove('bg-emerald-800', 'text-white', 'shadow-sm');
      tabEnrollmentBtn?.classList.add('text-emerald-900', 'hover:bg-emerald-50');

      if (modalTitle) modalTitle.textContent = "Book Your Free 15-Minute Placement Assessment";
      if (submitBtn) {
        submitBtn.innerHTML = `
          <span>Confirm Assessment on WhatsApp</span>
          <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
        `;
      }
    } else {
      tabEnrollmentBtn?.classList.add('bg-emerald-800', 'text-white', 'shadow-sm');
      tabEnrollmentBtn?.classList.remove('text-emerald-900', 'hover:bg-emerald-50');

      tabAssessmentBtn?.classList.remove('bg-emerald-800', 'text-white', 'shadow-sm');
      tabAssessmentBtn?.classList.add('text-emerald-900', 'hover:bg-emerald-50');

      if (modalTitle) modalTitle.textContent = "Complete Student Enrollment Registration";
      if (submitBtn) {
        submitBtn.innerHTML = `
          <span>Submit Enrollment via WhatsApp</span>
          <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
        `;
      }
    }
  },

  async handleSubmit(e) {
    e.preventDefault();

    const studentName = document.getElementById('student-name')?.value.trim();
    const age = document.getElementById('student-age')?.value;
    const track = document.getElementById('student-track')?.value;
    const program = document.getElementById('program-select')?.value;
    const format = document.getElementById('format-select')?.value;
    const currentLevel = document.getElementById('current-level')?.value;
    const preferredTimeWAT = document.getElementById('preferred-time-select')?.value;
    const preferredDays = document.getElementById('preferred-days')?.value;
    const email = document.getElementById('student-email')?.value.trim();
    const phone = document.getElementById('student-phone')?.value.trim();
    const notes = document.getElementById('student-notes')?.value.trim();
    const errorBanner = document.getElementById('modal-error-banner');
    const submitBtn = document.getElementById('form-submit-btn');

    if (errorBanner) {
      errorBanner.classList.add('hidden');
      errorBanner.innerHTML = '';
    }

    if (!studentName || !age || !email || !phone || !track || !program || !format || !currentLevel || !preferredTimeWAT) {
      this.showErrorBanner("Please fill in all required fields marked with an asterisk (*).", null);
      return;
    }

    const userTz = TimezoneManager.getUserTimezone();
    const tzLabel = TimezoneManager.getTimezoneShortLabel(userTz);
    const localTimeSummary = `${userTz} (${tzLabel})`;
    const preferredSchedule = preferredDays
      ? `${preferredTimeWAT} — ${preferredDays}`
      : preferredTimeWAT;

    const programMap = {
      'noorani-qaida': 'Noorani Qaida / Foundational Arabic Reading',
      'noorani qaida': 'Noorani Qaida / Foundational Arabic Reading',
      'tajweed': 'Quran Recitation with Tajweed',
      'quran-tajweed': 'Quran Recitation with Tajweed',
      'hifz': 'Hifz (Quran Memorization) & Revision',
      'hifz-revision': 'Hifz (Quran Memorization) & Revision',
      'islamic-studies': 'Islamic Studies',
      'arabic': 'Arabic Language',
      'arabic-language': 'Arabic Language'
    };

    const formatMap = {
      '1-on-1': '1-on-1',
      'one-on-one': '1-on-1',
      'private': '1-on-1',
      'small-group': 'Small Group',
      'small group': 'Small Group',
      'group': 'Small Group'
    };

    const normalizedProgram = programMap[program?.toLowerCase()] || program;
    const normalizedFormat = formatMap[format?.toLowerCase()] || format;

    const localPayload = {
      formType: this.currentTab,
      studentName,
      age,
      track,
      program: normalizedProgram,
      format: normalizedFormat,
      currentLevel,
      preferredTimeWAT,
      localTimeSummary,
      preferredDays,
      email,
      phone,
      notes
    };

    const fallbackWaUrl = WhatsAppService.createBookingUrl(localPayload);

    const apiPayload = {
      submissionType: this.currentTab === 'assessment' ? 'Pre-Test Assessment' : 'Full Enrollment',
      studentName,
      studentAge: Number(age),
      track,
      quranLevel: currentLevel,
      program: normalizedProgram,
      format: normalizedFormat,
      preferredSchedule,
      email,
      whatsapp: phone
    };

    const localPayload = {
      formType: this.currentTab,
      studentName,
      age,
      track,
      normalizedProgram,
      normalizedFormat,
      currentLevel,
      preferredTimeWAT,
      localTimeSummary,
      preferredDays,
      email,
      phone,
      notes
    };

    const fallbackWaUrl = WhatsAppService.createBookingUrl(localPayload);

    const programMap = {
      'noorani-qaida': 'Noorani Qaida / Foundational Arabic Reading',
      'noorani qaida': 'Noorani Qaida / Foundational Arabic Reading',
      'tajweed': 'Quran Recitation with Tajweed',
      'quran-tajweed': 'Quran Recitation with Tajweed',
      'hifz': 'Hifz (Quran Memorization) & Revision',
      'hifz-revision': 'Hifz (Quran Memorization) & Revision',
      'islamic-studies': 'Islamic Studies',
      'arabic': 'Arabic Language',
      'arabic-language': 'Arabic Language'
    };

    const formatMap = {
      '1-on-1': '1-on-1',
      'one-on-one': '1-on-1',
      'private': '1-on-1',
      'small-group': 'Small Group',
      'small group': 'Small Group',
      'group': 'Small Group'
    };

    const normalizedProgram = programMap[program?.toLowerCase()] || program;
    const normalizedFormat = formatMap[format?.toLowerCase()] || format;

    const apiPayload = {
      submissionType: this.currentTab === 'assessment' ? 'Pre-Test Assessment' : 'Full Enrollment',
      studentName,
      studentAge: Number(age),
      track,
      quranLevel: currentLevel,
      normalizedProgram,
      normalizedFormat,
      preferredSchedule,
      email,
      whatsapp: phone
    };

    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-70', 'cursor-not-allowed');
      submitBtn.innerHTML = `
        <svg class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <span>Sending Application...</span>
      `;
    }

    try {
      const response = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const waUrl = result.whatsappUrl || fallbackWaUrl;
        this.renderSuccessView(localPayload, waUrl, Boolean(result.studentEmailSent));
      } else {
        const errMsg = result.error || (Array.isArray(result.errors) ? result.errors.join(' ') : 'Could not send confirmation email right now.');
        this.showErrorBanner(errMsg, result.whatsappUrl || fallbackWaUrl);
      }
    } catch (err) {
      this.showErrorBanner('Network error while submitting application. You can complete your confirmation directly via WhatsApp below.', fallbackWaUrl);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  },

  showErrorBanner(message, fallbackWaUrl) {
    const errorBanner = document.getElementById('modal-error-banner');
    if (!errorBanner) return;
    errorBanner.classList.remove('hidden');
    errorBanner.innerHTML = `
      <div class="font-semibold flex items-start gap-2">
        <span>⚠️</span>
        <span>${message}</span>
      </div>
      ${fallbackWaUrl ? `
        <a href="${fallbackWaUrl}" target="_blank" rel="noopener noreferrer"
           class="inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:text-emerald-950 underline">
          💬 Complete Confirmation Directly on WhatsApp →
        </a>
      ` : ''}
    `;
  },

  renderSuccessView(payload, waUrl, studentEmailSent = false) {
    const confirmationScreen = document.getElementById('modal-confirmation-screen');
    const formContainer = document.getElementById('modal-form-container');

    if (!confirmationScreen || !formContainer) return;

    formContainer.classList.add('hidden');
    confirmationScreen.classList.remove('hidden');

    confirmationScreen.innerHTML = `
      <div class="text-center py-6 px-4">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-emerald-300">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <div class="font-arabic text-2xl font-bold text-brand-emerald mb-1" dir="rtl" lang="ar">
          جَزَاكُمُ اللهُ خَيْرًا
        </div>
        <h3 class="text-2xl font-bold text-emerald-950 font-serif-academic mb-2">
          Your application has been received
        </h3>
        <p class="text-emerald-800/90 text-sm max-w-md mx-auto mb-4">
          Assalamu Alaikum <strong>${payload.studentName}</strong>. Your ${payload.formType === 'assessment' ? 'Pre-Test Assessment' : 'Full Enrollment'} details have been recorded.
        </p>

        <div class="max-w-md mx-auto mb-4 px-3.5 py-2.5 rounded-xl text-xs font-medium border ${studentEmailSent ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}">
          ${studentEmailSent
            ? `📧 An email receipt has been sent to <strong>${payload.email}</strong>.`
            : `📋 Admissions has been notified. Please click below to complete confirmation on WhatsApp.`}
        </div>

        <div class="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 text-left text-xs text-emerald-950 space-y-2 mb-6 max-w-md mx-auto">
          <div><strong>Program:</strong> ${payload.program} (${payload.format})</div>
          <div><strong>Track:</strong> ${payload.track} (Age: ${payload.age})</div>
          <div><strong>Preferred Time:</strong> ${payload.preferredTimeWAT}</div>
          <div><strong>WhatsApp Contact:</strong> ${payload.phone}</div>
        </div>

        <div class="space-y-3 max-w-xs mx-auto">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer"
             class="flex items-center justify-center w-full px-5 py-3.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold rounded-xl shadow-md transition-all text-sm gap-2">
            <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
            <span>Complete Confirmation on WhatsApp</span>
          </a>

          <button type="button" data-close-modal
                  class="w-full py-2.5 px-4 bg-white hover:bg-emerald-50 text-emerald-800 font-semibold border border-emerald-300 rounded-xl text-xs transition">
            Close Window
          </button>
        </div>
      </div>
    `;

    // Reattach close button listener
    confirmationScreen.querySelector('[data-close-modal]')?.addEventListener('click', () => this.close());
  }
};
