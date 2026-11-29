/** Visual attributes produced by ANSI SGR escape sequences. */
export interface AnsiStyle {
  fg?: string;
  bg?: string;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
}

/** A run of text sharing one visual style. */
export interface AnsiSpan {
  text: string;
  style: AnsiStyle;
}

/** One output line as a list of styled spans. */
export interface AnsiLine {
  spans: AnsiSpan[];
}

const ANSI_PALETTE = [
  "#45475a",
  "#f38ba8",
  "#a6e3a1",
  "#f9e2af",
  "#89b4fa",
  "#f5c2e7",
  "#94e2d5",
  "#bac2de",
];

const ANSI_BRIGHT_PALETTE = [
  "#585b70",
  "#f38ba8",
  "#a6e3a1",
  "#f9e2af",
  "#89b4fa",
  "#f5c2e7",
  "#94e2d5",
  "#ffffff",
];

/** Standard xterm 256-color palette entries for indexed colors. */
const xterm256Color = (index: number): string => {
  if (index < 8) {
    return ANSI_PALETTE[index];
  }
  if (index < 16) {
    return ANSI_BRIGHT_PALETTE[index - 8];
  }
  if (index < 232) {
    const offset = index - 16;
    const r = Math.floor(offset / 36);
    const g = Math.floor((offset % 36) / 6);
    const b = offset % 6;
    const channel = (value: number): number => (value === 0 ? 0 : value * 40 + 55);
    return `#${[channel(r), channel(g), channel(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")}`;
  }
  const gray = (index - 232) * 10 + 8;
  return `#${gray.toString(16).padStart(2, "0").repeat(3)}`;
};

interface ParserState {
  fg?: string;
  bg?: string;
  bold: boolean;
  dim: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

const initialState = (): ParserState => ({
  bold: false,
  dim: false,
  italic: false,
  underline: false,
  strikethrough: false,
});

const resetState = (state: ParserState): void => {
  state.fg = undefined;
  state.bg = undefined;
  state.bold = false;
  state.dim = false;
  state.italic = false;
  state.underline = false;
  state.strikethrough = false;
};

/** Consume an extended color sequence (38/48 ; 5 ; n or 38/48 ; 2 ; r ; g ; b). */
const consumeExtendedColor = (codes: number[], index: number): { color?: string; used: number } => {
  const mode = codes[index + 1];
  if (mode === 5 && codes[index + 2] !== undefined) {
    return { color: xterm256Color(codes[index + 2]), used: 2 };
  }
  if (mode === 2 && codes[index + 4] !== undefined) {
    const [r, g, b] = [codes[index + 2], codes[index + 3], codes[index + 4]];
    return {
      color: `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
      used: 4,
    };
  }
  return { used: 0 };
};

const applySgrCode = (state: ParserState, codes: number[], index: number): number => {
  const code = codes[index];
  if (code === 0) {
    resetState(state);
    return 0;
  }
  if (code === 1) {
    state.bold = true;
    return 0;
  }
  if (code === 2) {
    state.dim = true;
    return 0;
  }
  if (code === 3) {
    state.italic = true;
    return 0;
  }
  if (code === 4) {
    state.underline = true;
    return 0;
  }
  if (code === 9) {
    state.strikethrough = true;
    return 0;
  }
  if (code === 22) {
    state.bold = false;
    state.dim = false;
    return 0;
  }
  if (code === 23) {
    state.italic = false;
    return 0;
  }
  if (code === 24) {
    state.underline = false;
    return 0;
  }
  if (code === 29) {
    state.strikethrough = false;
    return 0;
  }
  if (code >= 30 && code <= 37) {
    state.fg = ANSI_PALETTE[code - 30];
    return 0;
  }
  if (code === 39) {
    state.fg = undefined;
    return 0;
  }
  if (code >= 40 && code <= 47) {
    state.bg = ANSI_PALETTE[code - 40];
    return 0;
  }
  if (code === 49) {
    state.bg = undefined;
    return 0;
  }
  if (code >= 90 && code <= 97) {
    state.fg = ANSI_BRIGHT_PALETTE[code - 90];
    return 0;
  }
  if (code >= 100 && code <= 107) {
    state.bg = ANSI_BRIGHT_PALETTE[code - 100];
    return 0;
  }
  if (code === 38 || code === 48) {
    const extended = consumeExtendedColor(codes, index);
    if (extended.color) {
      if (code === 38) {
        state.fg = extended.color;
      } else {
        state.bg = extended.color;
      }
    }
    return extended.used;
  }
  return 0;
};

const stateToStyle = (state: ParserState): AnsiStyle => {
  const style: AnsiStyle = {};
  if (state.fg) {
    style.fg = state.fg;
  }
  if (state.bg) {
    style.bg = state.bg;
  }
  if (state.bold) {
    style.bold = true;
  }
  if (state.dim) {
    style.dim = true;
  }
  if (state.italic) {
    style.italic = true;
  }
  if (state.underline) {
    style.underline = true;
  }
  if (state.strikethrough) {
    style.strikethrough = true;
  }
  return style;
};

const stylesEqual = (a: AnsiStyle, b: AnsiStyle): boolean => {
  return (
    a.fg === b.fg &&
    a.bg === b.bg &&
    a.bold === b.bold &&
    a.dim === b.dim &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.strikethrough === b.strikethrough
  );
};

/** Strip all ANSI escape sequences, returning plain text. */
export const stripAnsi = (input: string): string => {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: ANSI escape sequences are control characters by definition
  return input.replace(/\x1b(?:\[[0-9;?]*[A-Za-z]|\][^\x07]*\x07|\(B|\)0|[=>])/g, "");
};

/**
 * Parse a string containing ANSI escape sequences into styled lines.
 * Supports SGR colors (16/256/RGB) and text attributes; cursor movement
 * and other non-SGR sequences are stripped. Carriage returns overwrite
 * the current line up to the return point, matching terminal redraws.
 */
export const parseAnsi = (input: string): AnsiLine[] => {
  const state = initialState();
  const lines: AnsiLine[] = [{ spans: [] }];
  let buffer = "";
  let bufferStyle = stateToStyle(state);
  let cursorColumn = 0;

  const currentLine = (): AnsiLine => lines[lines.length - 1];

  const lineTextLength = (): number => {
    return currentLine().spans.reduce((total, span) => total + span.text.length, 0);
  };

  const flushBuffer = (): void => {
    if (buffer.length === 0) {
      return;
    }
    const line = currentLine();
    const lastSpan = line.spans[line.spans.length - 1];
    if (
      lastSpan &&
      lineTextLength() === cursorColumn - buffer.length &&
      stylesEqual(lastSpan.style, bufferStyle)
    ) {
      lastSpan.text += buffer;
    } else {
      line.spans.push({ text: buffer, style: { ...bufferStyle } });
    }
    buffer = "";
  };

  const carriageReturn = (): void => {
    flushBuffer();
    const line = currentLine();
    const merged = line.spans.map((span) => span.text).join("");
    const truncated = merged.slice(0, 0);
    line.spans = truncated ? [{ text: truncated, style: {} }] : [];
    cursorColumn = 0;
    bufferStyle = stateToStyle(state);
  };

  let index = 0;
  while (index < input.length) {
    const char = input[index];
    if (char === "\x1b") {
      flushBuffer();
      // biome-ignore lint/suspicious/noControlCharactersInRegex: CSI sequences start with the ESC control character
      const csiMatch = /^\x1b\[([0-9;?]*)([A-Za-z])/.exec(input.slice(index, index + 64));
      if (csiMatch) {
        const finalByte = csiMatch[2];
        if (finalByte === "m") {
          const params = csiMatch[1].replace("?", "");
          const codes =
            params === "" ? [0] : params.split(";").map((part) => Number.parseInt(part, 10) || 0);
          for (let ci = 0; ci < codes.length; ci += 1) {
            ci += applySgrCode(state, codes, ci);
          }
          bufferStyle = stateToStyle(state);
        }
        // Non-SGR CSI sequences (cursor movement, erase) are skipped.
        index += csiMatch[0].length;
        continue;
      }
      // biome-ignore lint/suspicious/noControlCharactersInRegex: OSC sequences are delimited by control characters
      const oscMatch = /^\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/.exec(input.slice(index, index + 512));
      if (oscMatch) {
        index += oscMatch[0].length;
        continue;
      }
      // Two-character sequences like ESC(B, ESC= are skipped.
      index += input[index + 1] !== undefined && /[()#=>0-9A-Z]/.test(input[index + 1]) ? 2 : 1;
      continue;
    }
    if (char === "\n") {
      flushBuffer();
      lines.push({ spans: [] });
      cursorColumn = 0;
      index += 1;
      continue;
    }
    if (char === "\r") {
      carriageReturn();
      index += 1;
      continue;
    }
    if (char === "\x08") {
      flushBuffer();
      cursorColumn = Math.max(0, cursorColumn - 1);
      const line = currentLine();
      const merged = line.spans.map((span) => span.text).join("");
      line.spans = merged
        ? [{ text: merged.slice(0, cursorColumn), style: line.spans[0]?.style ?? {} }]
        : [];
      index += 1;
      continue;
    }
    if (char === "\x07" || char === "\x00") {
      index += 1;
      continue;
    }
    buffer += char;
    cursorColumn += 1;
    index += 1;
  }
  flushBuffer();
  return lines;
};
