const stack = (family: string) => `'${family}', ui-sans-serif, system-ui, sans-serif`;

interface FontOption {
  id: string;
  label: string;
  stack: string;
}

interface FontGroup {
  label: string;
  fonts: readonly FontOption[];
}

export const FONT_GROUPS: readonly FontGroup[] = [
  {
    label: 'Core',
    fonts: [
      {
        id: 'space-grotesk',
        label: 'Space Grotesk',
        stack: "'Space Grotesk Variable', 'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
      },
      {
        id: 'jetbrains-mono',
        label: 'JetBrains Mono',
        stack: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace",
      },
    ],
  },
  {
    label: 'Barber',
    fonts: [
      { id: 'barber', label: 'Complete', stack: stack('Barber') },
      { id: 'barber-fill', label: 'Fill', stack: stack('Barber Fill') },
      { id: 'barber-outline', label: 'Outline', stack: stack('Barber Outline') },
      { id: 'barber-right', label: 'Right', stack: stack('Barber Right') },
      { id: 'barber-shadow', label: 'Shadow', stack: stack('Barber Shadow') },
    ],
  },
  {
    label: 'Danhda',
    fonts: [{ id: 'danhda', label: 'Danhda', stack: stack('Danhda') }],
  },
  {
    label: 'Finesse',
    fonts: [
      { id: 'finesse', label: 'Roman', stack: stack('Finesse') },
      { id: 'finesse-flair', label: 'Flair', stack: stack('Finesse Flair') },
      { id: 'finesse-future', label: 'Future', stack: stack('Finesse Future') },
      { id: 'finesse-italic', label: 'Italic', stack: stack('Finesse Italic') },
      { id: 'finesse-oblique', label: 'Oblique', stack: stack('Finesse Oblique') },
    ],
  },
  {
    label: 'Patriot',
    fonts: [{ id: 'patriot', label: 'Patriot', stack: stack('Patriot') }],
  },
  {
    label: 'Westgate',
    fonts: [{ id: 'westgate', label: 'Westgate', stack: stack('Westgate') }],
  },
];

export const FONT_OPTIONS = FONT_GROUPS.flatMap((group) => group.fonts);

export const FONT_DEFAULTS = {
  fontText: 'space-grotesk',
  fontDisplay: 'space-grotesk',
  fontMono: 'jetbrains-mono',
} as const;
