/** Site-wide palette, font pairing, and optional accent override. */
export const paletteChoice = "regatta";
export const fontChoice = "dm-serif";
export const accentOverride: string | null = "#713b50";

export interface Palette {
  paper: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentInk: string;
}

export const PALETTES: Record<string, Palette> = {
  regatta: {
    paper: "#faf8f4",
    surface: "#ffffff",
    ink: "#1c2733",
    muted: "#5b6b7b",
    line: "#e3ddd2",
    accent: "#155e8f",
    accentInk: "#ffffff",
  },
  dune: {
    paper: "#faf6ef",
    surface: "#fffdf8",
    ink: "#37302a",
    muted: "#7c6f5f",
    line: "#eadfcd",
    accent: "#b4552d",
    accentInk: "#ffffff",
  },
  orchard: {
    paper: "#f6f8f4",
    surface: "#ffffff",
    ink: "#20301f",
    muted: "#5d705b",
    line: "#dde5d8",
    accent: "#3a6b35",
    accentInk: "#ffffff",
  },
  noir: {
    paper: "#141417",
    surface: "#1d1d21",
    ink: "#f2f0eb",
    muted: "#a3a09a",
    line: "#2c2c31",
    accent: "#e8b04b",
    accentInk: "#1a1508",
  },
};

/** Font pairings use the CSS variables registered in src/app/fonts.ts. */
export const FONT_PAIRINGS: Record<string, { heading: string; body: string }> = {
  editorial: { heading: "var(--font-fraunces)", body: "var(--font-inter)" },
  geometric: { heading: "var(--font-space-grotesk)", body: "var(--font-inter)" },
  classic: { heading: "var(--font-lora)", body: "var(--font-inter)" },
  "dm-serif": {
    heading: "var(--font-dm-serif-display)",
    body: "var(--font-inter)",
  },
};

export function resolvedTheme() {
  const palette = PALETTES[paletteChoice] ?? PALETTES.regatta;
  const fonts = FONT_PAIRINGS[fontChoice] ?? FONT_PAIRINGS.editorial;

  return {
    ...palette,
    accent: accentOverride ?? palette.accent,
    headingFont: fonts.heading,
    bodyFont: fonts.body,
  };
}