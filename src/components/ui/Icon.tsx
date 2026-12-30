const PATHS: Record<string, string> = {
  menu: "M4 6h16M4 12h16M4 18h10",
  search: "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35",
  sound: "M11 5 6 9H2v6h4l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8",
  mute: "M11 5 6 9H2v6h4l5 4V5Zm11 4-6 6m0-6 6 6",
  play: "M7 4v16l13-8L7 4Z",
  pause: "M7 4h4v16H7zM14 4h4v16h-4z",
  close: "M6 6l12 12M18 6 6 18",
  orbit: "M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 12c0-3 4-5.5 9-5.5s9 2.5 9 5.5-4 5.5-9 5.5S3 15 3 12Z",
  tag: "M3 12V4h8l10 10-8 8L3 12Zm5-4h.01",
  home: "M3 11 12 3l9 8v10h-6v-6H9v6H3V11Z",
  galaxy: "M12 12m-1.5 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M12 3c5 0 8 3 8 6s-4 3-8 3-8 1-8 4 3 5 8 5",
  target: "M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 2v3M12 19v3M2 12h3M19 12h3",
  chevron: "m9 6 6 6-6 6",
  keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10",
};

export function Icon({ name, size = 18 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
