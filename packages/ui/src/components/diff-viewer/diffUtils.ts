export type DiffLineType = "added" | "removed" | "context";

export interface DiffLine {
  type: DiffLineType;
  /** Line content without trailing newline. */
  content: string;
  /** 1-based line number in the original text, when present. */
  oldLineNumber?: number;
  /** 1-based line number in the modified text, when present. */
  newLineNumber?: number;
}

export interface DiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

interface LcsCell {
  length: number;
}

/**
 * Compute the longest common subsequence table over two line arrays.
 * Operates bottom-up so `table[i][j]` is the LCS length of the suffixes
 * starting at `i` and `j`.
 */
function buildLcsTable(oldLines: string[], newLines: string[]): LcsCell[][] {
  const rows = oldLines.length + 1;
  const cols = newLines.length + 1;
  const table: LcsCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ length: 0 })),
  );
  for (let i = oldLines.length - 1; i >= 0; i -= 1) {
    for (let j = newLines.length - 1; j >= 0; j -= 1) {
      if (oldLines[i] === newLines[j]) {
        table[i][j] = { length: table[i + 1][j + 1].length + 1 };
      } else {
        table[i][j] = {
          length: Math.max(table[i + 1][j].length, table[i][j + 1].length),
        };
      }
    }
  }
  return table;
}

function splitLines(text: string): string[] {
  if (text === "") return [];
  const lines = text.split("\n");
  // A trailing newline means the last element is an empty artifact of the
  // split, not a real empty line in the file.
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/**
 * Line-oriented diff of two texts using the classic LCS dynamic program.
 * Suitable for configuration files and small-to-medium sources; consumers
 * diffing very large files should chunk input upstream.
 */
export function diffLines(oldText: string, newText: string): DiffResult {
  const oldLines = splitLines(oldText);
  const newLines = splitLines(newText);
  const table = buildLcsTable(oldLines, newLines);

  const lines: DiffLine[] = [];
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;
  let i = 0;
  let j = 0;

  while (i < oldLines.length && j < newLines.length) {
    if (oldLines[i] === newLines[j]) {
      lines.push({
        type: "context",
        content: oldLines[i],
        oldLineNumber: i + 1,
        newLineNumber: j + 1,
      });
      unchangedCount += 1;
      i += 1;
      j += 1;
    } else if (table[i + 1][j].length >= table[i][j + 1].length) {
      lines.push({ type: "removed", content: oldLines[i], oldLineNumber: i + 1 });
      removedCount += 1;
      i += 1;
    } else {
      lines.push({ type: "added", content: newLines[j], newLineNumber: j + 1 });
      addedCount += 1;
      j += 1;
    }
  }
  while (i < oldLines.length) {
    lines.push({ type: "removed", content: oldLines[i], oldLineNumber: i + 1 });
    removedCount += 1;
    i += 1;
  }
  while (j < newLines.length) {
    lines.push({ type: "added", content: newLines[j], newLineNumber: j + 1 });
    addedCount += 1;
    j += 1;
  }

  return { lines, addedCount, removedCount, unchangedCount };
}

export interface CollapsedDiffRow {
  kind: "line" | "gap";
  line?: DiffLine;
  /** Number of hidden context lines when kind is "gap". */
  hiddenCount?: number;
}

/**
 * Collapse long runs of unchanged context lines into gap markers, keeping
 * `contextLines` rows of context around every change. Runs shorter than
 * `contextLines * 2 + 1` stay fully expanded.
 */
export function collapseContext(lines: DiffLine[], contextLines = 3): CollapsedDiffRow[] {
  if (contextLines < 0) {
    return lines.map((line) => ({ kind: "line", line }));
  }
  const rows: CollapsedDiffRow[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (line.type !== "context") {
      rows.push({ kind: "line", line });
      index += 1;
      continue;
    }
    // Measure this run of context lines.
    let runEnd = index;
    while (runEnd < lines.length && lines[runEnd].type === "context") runEnd += 1;
    const runLength = runEnd - index;
    const isStart = index === 0;
    const isEnd = runEnd === lines.length;
    const keepHead = isStart ? contextLines : contextLines;
    const keepTail = isEnd ? contextLines : contextLines;

    if (runLength <= keepHead + keepTail + 1) {
      for (let k = index; k < runEnd; k += 1) {
        rows.push({ kind: "line", line: lines[k] });
      }
    } else {
      for (let k = index; k < index + keepHead; k += 1) {
        rows.push({ kind: "line", line: lines[k] });
      }
      rows.push({ kind: "gap", hiddenCount: runLength - keepHead - keepTail });
      for (let k = runEnd - keepTail; k < runEnd; k += 1) {
        rows.push({ kind: "line", line: lines[k] });
      }
    }
    index = runEnd;
  }
  return rows;
}
