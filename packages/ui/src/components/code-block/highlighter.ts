import type { HighlighterCore } from "shiki/core";

import { loadCodeBlockGrammar } from "./languages";

interface HighlighterCache {
  highlighterPromise?: Promise<HighlighterCore>;
  grammarPromises: Map<string, Promise<void>>;
}

/**
 * Nuxt may emit auto-imported components into separate SSR chunks. A Symbol.for-backed cache
 * gives every module instance in the same prerender process one Shiki pipeline and grammar cache.
 */
const CACHE_KEY = Symbol.for("@elysola/ui/code-block-highlighter");
const globalCache = globalThis as typeof globalThis & Record<symbol, HighlighterCache | undefined>;

const getCache = (): HighlighterCache => {
  const existing = globalCache[CACHE_KEY];
  if (existing) return existing;

  const cache: HighlighterCache = { grammarPromises: new Map() };
  globalCache[CACHE_KEY] = cache;
  return cache;
};

const createHighlighter = async (): Promise<HighlighterCore> => {
  const [
    { createHighlighterCore },
    { createJavaScriptRegexEngine },
    { default: darkTheme },
    { default: lightTheme },
  ] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/dist/themes/github-dark.mjs"),
    import("shiki/dist/themes/github-light.mjs"),
  ]);

  // Several github-light token colors fall below WCAG AA 4.5:1 on the
  // light code surface (#f8fafc). Darkened replacements keep the same hue
  // family: green tags 4.42→4.85, keyword red 4.37→5.12, orange 3.34→4.81.
  // Diff-only colors (#fafbfc/#f6f8fa) are skipped: they paint gutter rows
  // that carry their own backgrounds rather than code text.
  const LIGHT_COLOR_FIXES: Record<string, string> = {
    "#22863a": "#1a7f37",
    "#d73a49": "#cf222e",
    "#e36209": "#bc4c00",
  };
  const accessibleLightTheme = {
    ...lightTheme,
    tokenColors: (lightTheme.tokenColors ?? []).map((scope) => {
      const foreground = scope?.settings?.foreground?.toLowerCase();
      const fixed = foreground ? LIGHT_COLOR_FIXES[foreground] : undefined;
      return fixed ? { ...scope, settings: { ...scope.settings, foreground: fixed } } : scope;
    }),
  };

  return createHighlighterCore({
    themes: [darkTheme, accessibleLightTheme],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  });
};

const getHighlighter = (): Promise<HighlighterCore> => {
  const cache = getCache();
  if (!cache.highlighterPromise) {
    cache.highlighterPromise = createHighlighter().catch((error: unknown) => {
      cache.highlighterPromise = undefined;
      cache.grammarPromises.clear();
      throw error;
    });
  }
  return cache.highlighterPromise;
};

const loadGrammar = (grammar: string): Promise<void> => {
  const cache = getCache();
  const existing = cache.grammarPromises.get(grammar);
  if (existing) return existing;

  const promise = getHighlighter().then(async (highlighter) => {
    if (highlighter.getLoadedLanguages().includes(grammar)) return;

    const language = loadCodeBlockGrammar(grammar);
    if (!language) throw new Error(`Unsupported CodeBlock grammar: ${grammar}`);
    await highlighter.loadLanguage(language);
  });

  cache.grammarPromises.set(grammar, promise);
  promise.catch(() => {
    if (cache.grammarPromises.get(grammar) === promise) cache.grammarPromises.delete(grammar);
  });
  return promise;
};

/** Return the shared highlighter after its requested grammar has loaded. */
export const getCodeBlockHighlighter = async (grammar: string): Promise<HighlighterCore> => {
  const highlighter = await getHighlighter();
  await loadGrammar(grammar);
  return highlighter;
};
