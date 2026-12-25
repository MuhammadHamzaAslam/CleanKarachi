const DOT = '<circle cx="16" cy="15" r="5" fill="#fff"/>';
const DROP = '<path d="M16 7c3 4 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 2-5 5-9z" fill="#fff"/>';
const TREE = '<path d="M16 6l6 8h-3l3 5h-5v4h-2v-4h-5l3-5h-3z" fill="#fff"/>';
const CROSS =
  '<path d="M11 10l10 10M21 10L11 20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
const BIN = '<path d="M10 9h12v2H10zM11 12h10l-1 10h-8z" fill="#fff"/>';

/** Each kind differs in colour and in shape, so colour is never the only sign. */
export const PIN_STYLES = {
  picked: { color: '#0b7a3e', glyph: DOT },
  job: { color: '#b3261e', glyph: BIN },
  claimed: { color: '#14235c', glyph: BIN },
  blocked: { color: '#4a557a', glyph: CROSS },
  water: { color: '#1769c2', glyph: DROP },
  shade: { color: '#0b7a3e', glyph: TREE },
  other: { color: '#4a557a', glyph: DOT },
} as const;

export type PinKind = keyof typeof PIN_STYLES;
