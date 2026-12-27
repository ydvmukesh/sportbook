/** Animated equalizer waveform displayed while a live stream is loading. */
export function StreamLoadingWave() {
  return (
    <div
      data-ui="stream-loading-wave"
      aria-hidden="true"
      className="flex items-center justify-center gap-1"
    >
      <span className="sb-stream-wave-bar h-3 w-1 rounded-full bg-text-on-nav" />
      <span className="sb-stream-wave-bar h-5 w-1 rounded-full bg-text-on-nav" />
      <span className="sb-stream-wave-bar h-3.5 w-1 rounded-full bg-text-on-nav" />
      <span className="sb-stream-wave-bar h-6 w-1 rounded-full bg-text-on-nav" />
      <span className="sb-stream-wave-bar h-3 w-1 rounded-full bg-text-on-nav" />
    </div>
  );
}
