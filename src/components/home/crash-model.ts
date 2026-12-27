/** The real figures from content/work/crash-hunt.md, in MB. */
export const LIMIT_MB = 192;
export const MAX_MB = 266;
export const CLAMP_MB = 8 / 1024;

/** Slider position (0–100) to message size. Squared, so small sizes get room. */
export const messageMb = (slider: number) =>
  Math.max(0.001, MAX_MB * (slider / 100) ** 2);

export const formatMb = (mb: number) =>
  mb < 1
    ? `${Math.max(1, Math.round(mb * 1024))}\u00a0KB`
    : `${Math.round(mb)}\u00a0MB`;

export function crashState(slider: number, clamped: boolean) {
  const wanted = messageMb(slider);
  const used = clamped ? Math.min(wanted, CLAMP_MB) : wanted;
  const dead = used > LIMIT_MB;
  return {
    wanted,
    used,
    dead,
    /** Height of the drawn log text, in percent. A sliver stays visible when clamped. */
    fill: Math.min(100, Math.max(clamped ? 1.5 : 0, (used / LIMIT_MB) * 100)),
    message: dead
      ? `The phone allows about ${LIMIT_MB} MB. This message needs ${formatMb(used)}, so the app dies. Now turn on the fix.`
      : clamped
        ? wanted > CLAMP_MB
          ? `The message was ${formatMb(wanted)}. Only 8 KB gets through, so the app keeps running.`
          : "This message is already under 8 KB, so all of it gets through."
        : `The app is still alive. Keep going until it passes ${LIMIT_MB} MB.`,
  };
}
