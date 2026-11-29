---
"@elysola/ui": minor
---

Add `Terminal` component for ANSI escape sequence output: 16/256/24-bit colors and text attributes are parsed into styled spans, with line numbers, plain-text copy, auto-follow scrolling and a blinking cursor for streaming build and CI logs. `parseAnsi` and `stripAnsi` parsing utilities are exported.
