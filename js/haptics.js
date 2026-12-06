// Vibration feedback. Supported on most Android browsers.
// iOS Safari has no Vibration API, so iPhone users get the visual feedback only.
export const supported = typeof navigator !== 'undefined' && 'vibrate' in navigator;

function buzz(pattern, enabled) {
  if (enabled && supported) navigator.vibrate(pattern);
}

export const tapFeedback = (on) => buzz(12, on);                         // short tick
export const completeFeedback = (on) => buzz([90, 70, 90, 70, 220], on); // distinct triple pulse
