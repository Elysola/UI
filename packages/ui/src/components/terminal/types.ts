/** Props accepted by the `Terminal` component. */
export interface TerminalProps {
  /** Full output content, may include ANSI escape sequences. */
  content?: string;
  /** Header title. */
  title?: string;
  /** Fixed viewport height. */
  height?: string;
  /** Show line numbers in the gutter. */
  showLineNumbers?: boolean;
  /** Enable plain-text copy button (ANSI sequences stripped). */
  copyable?: boolean;
  /** Keep scrolled to the bottom while content grows. */
  autoScroll?: boolean;
  /** Wrap long lines instead of horizontal scrolling. */
  wrap?: boolean;
  /** Text shown when content is empty. */
  emptyText?: string;
  /** Show a blinking cursor block after the final line. */
  showCursor?: boolean;
  class?: string;
}
