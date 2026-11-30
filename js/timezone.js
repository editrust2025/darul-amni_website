/**
 * Daru-l-Amni Institute - Timezone Intelligence Module
 * Institute Base Timezone: West Africa Time (WAT) = UTC+1 (Lagos / Abuja, Nigeria)
 */

const WAT_TIMEZONE = 'Africa/Lagos';

export const TimezoneManager = {
  getUserTimezone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch (e) {
      return 'UTC';
    }
  },

  formatTime(date, timeZone) {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: timeZone
    }).format(date);
  },

  getTimezoneShortLabel(timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZoneName: 'short',
        timeZone: timeZone
      }).formatToParts(new Date());
      const zonePart = parts.find(p => p.type === 'timeZoneName');
      return zonePart ? zonePart.value : timeZone;
    } catch (e) {
      return timeZone;
    }
  },

  /**
   * Convert a given hour (0-23) in WAT (UTC+1) to the visitor's local time string
   * e.g., 17 (5:00 PM WAT) -> "4:00 PM GMT" in London (winter) or "11:00 AM EST" in New York
   */
  convertWATToLocal(hourWAT, minute = 0) {
    const userTz = this.getUserTimezone();
    // Create reference date today in WAT
    const now = new Date();
    // WAT is always UTC+1
    const utcDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hourWAT - 1, minute));

    const localFormatted = this.formatTime(utcDate, userTz);
    const localZoneName = this.getTimezoneShortLabel(userTz);

    return {
      localFormatted,
      localZoneName,
      userTz,
      isSameAsWAT: userTz === WAT_TIMEZONE || localZoneName === 'WAT'
    };
  },

  /**
   * Renders human-friendly helper badge text for slot pickers
   */
  formatSlotWithLocal(watTimeLabel, hourWAT) {
    const { localFormatted, localZoneName, isSameAsWAT } = this.convertWATToLocal(hourWAT);
    if (isSameAsWAT) {
      return `${watTimeLabel} (WAT / Nigeria Time)`;
    }
    return `${watTimeLabel} WAT (≈ ${localFormatted} ${localZoneName} your time)`;
  }
};
