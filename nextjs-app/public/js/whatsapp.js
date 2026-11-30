/**
 * Daru-l-Amni Institute - WhatsApp Payload & Deep-Link Module
 * Verified Admissions Line: +2348168599819
 */

export const ADMISSIONS_PHONE = '2348168599819';

export const WhatsAppService = {
  /**
   * Constructs an official Admissions WhatsApp URL with pre-filled message
   */
  createBookingUrl(payload) {
    const isAssessment = payload.formType === 'assessment';
    const title = isAssessment
      ? '🌟 *Daru-l-Amni Institute - Placement Assessment Booking*'
      : '📋 *Daru-l-Amni Institute - Full Enrollment Application*';

    const lines = [
      title,
      '────────────────────────────',
      `👤 *Student Name:* ${payload.studentName}`,
      `🎂 *Age:* ${payload.age} years old`,
      `🕌 *Learning Track:* ${payload.track}`,
      `📖 *Desired Program:* ${payload.program}`,
      `👥 *Class Format:* ${payload.format}`,
      `📊 *Current Quran Level:* ${payload.currentLevel}`,
      `⏰ *Preferred Time (WAT):* ${payload.preferredTimeWAT}`,
      payload.localTimeSummary ? `🌍 *Student Local Time:* ${payload.localTimeSummary}` : '',
      `📅 *Preferred Days:* ${payload.preferredDays || 'Flexible'}`,
      `📧 *Email:* ${payload.email || 'Not provided'}`,
      `📱 *Applicant WhatsApp:* ${payload.phone}`,
      payload.notes ? `📝 *Special Notes:* ${payload.notes}` : '',
      '────────────────────────────',
      'Assalamu Alaykum wa Rahmatullah,',
      'I have submitted this form on darulamni.com and would like to confirm the next steps for onboarding and Google Meet class scheduling. Jazakumullahu Khairan.'
    ].filter(line => line !== '');

    const message = lines.join('\n');
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${ADMISSIONS_PHONE}?text=${encoded}`;
  },

  /**
   * Instant direct chat URL for quick inquiries / floating button
   */
  createGeneralInquiryUrl() {
    const text = encodeURIComponent(
      'Assalamu Alaykum Daru-l-Amni Admissions Team, I am interested in Quran and Arabic classes for myself/my children. Could you please share more information regarding class schedules and placement assessments?'
    );
    return `https://wa.me/${ADMISSIONS_PHONE}?text=${text}`;
  }
};
