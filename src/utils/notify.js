/**
 * Operator notifications driven by Settings toggles.
 * Browser Notification API + optional beep (Web Audio).
 */

let audioCtx = null;

function playBeep(tone = 'info') {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = tone === 'critical' ? 880 : tone === 'dispatch' ? 660 : 520;
    gain.gain.value = 0.04;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    osc.stop(audioCtx.currentTime + 0.26);
  } catch {
    /* ignore */
  }
}

export async function ensureNotificationPermission() {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * @param {object} settings
 * @param {{ title: string, body?: string, tone?: 'info'|'critical'|'dispatch' }} opts
 */
export function notifyOperator(settings = {}, { title, body = '', tone = 'info' } = {}) {
  if (settings.soundAlerts) playBeep(tone);

  if (settings.browserPush && typeof Notification !== 'undefined') {
    if (Notification.permission === 'granted') {
      try {
        // eslint-disable-next-line no-new
        new Notification(title, { body, silent: !settings.soundAlerts });
      } catch {
        /* ignore */
      }
    }
  }

  // Demo stubs for email/SMS — recorded for Settings activity log
  const channel = [];
  if (settings.emailAlerts) channel.push('email');
  if (settings.smsDispatch) channel.push('sms');
  if (channel.length) {
    try {
      const key = 'margadarshan-notify-log';
      const prev = JSON.parse(localStorage.getItem(key) || '[]');
      const row = {
        at: new Date().toISOString(),
        title,
        body,
        channels: channel,
        tone,
      };
      localStorage.setItem(key, JSON.stringify([row, ...prev].slice(0, 40)));
      window.dispatchEvent(new CustomEvent('margadarshan-notify', { detail: row }));
    } catch {
      /* ignore */
    }
  }

  return true;
}

export function readNotifyLog() {
  try {
    return JSON.parse(localStorage.getItem('margadarshan-notify-log') || '[]');
  } catch {
    return [];
  }
}

export function clearNotifyLog() {
  localStorage.removeItem('margadarshan-notify-log');
}
