# @elysola/ui

## 0.5.0

### Minor Changes

- 7f4ff27: Add the ApiReference component for documenting props, events, slots, and exposed methods.
- cd84880: Add the CopySnippet component for command-line snippets with package manager tabs, prefixes, and copy interaction.
- 534377c: Add the FeedbackBar component for document editing, issue reporting, sharing, and reader feedback.
- 055bccd: Add the LogViewer component for console terminal logs with search filtering, line numbers, and tail following.
- 9df0b12: Add the MetricCard component for displaying key performance indicators, delta trends, units, and loading states in console dashboards.
- 816cb52: Add the SecretField component for masked credentials with reveal and secure copy actions.
- 97a7cc2: Add the StatusBadge component for semantic console status indicators with presets, tones, and pulse states.
- 9cc3846: Add density mode support (compact, default, relaxed) to DataTable for high-density console views.
- 9195fc7: **Breaking:** ReCloud Studio is now Elysola. The package moves from `@recloudstudio/ui` to `@elysola/ui`.

  Migration:

  - Replace `@recloudstudio/ui` imports and dependencies with `@elysola/ui`.
  - Rename the Nuxt module config key `recloudUI` to `elysolaUI`.
  - Rename `Recloud*` components to `Elysola*` (for example `RecloudButton` → `ElysolaButton`).
  - Rename `recloud-*` CSS classes, custom properties and theme tokens to `elysola-*`.

### Patch Changes

- 8cafafe: Align Card, Callout, and Banner container styles with semantic theme tokens.
- fab30b6: Align Checkbox and DataTable styles with semantic theme tokens for background, border, focus rings, hover, and selection states.
- 7293db6: Expose semantic theme color tokens and use them in the Input component for consistent palette-aware styling.

## 0.4.0

### Minor Changes

- 4bf303a: Add reusable ComponentExample, ApiTable, and PageHeader primitives for documentation interfaces.
- 643e59f: Add Container, Section, and ThemeToggle components for unified responsive page layouts and ready-to-use theme toggles.
- f413b99: Add Markdown rendering system with GFM, TOC heading extraction, Shiki code blocks, and documentation directive extensions.
- ab2a510: Add SearchInput and SearchBox components with debounced querying, clearable input, loading state, shortcuts, and suggestions flyout.
- da825d2: Expand CodeBlock language support with on-demand syntax loading, resilient retries, accessible scrolling, adaptive line numbers, and smoother collapsed and height-limited states.

### Patch Changes

- b0f351d: Reuse one process-wide Shiki highlighting pipeline during Nuxt SSR and prerendering while retaining on-demand grammar loading.
- 8f0b46b: Wrap long InlineCode values into independently decorated line fragments in narrow containers instead of overflowing or leaving trailing background space.

## 0.3.0

### Minor Changes

- a9d63bd: Add documentation and typography component suite: Callout, InlineCode, Steps, AnchorHeading, Toc, PrevNext, NavTree, and CodeGroup with accessibility and locale support.
- cb1839b: Add universal `Icon` component and multi-library icon resolution registry with `IconSource` integration across TreeView, NavTree, CommandPalette, Tabs, CodeBlock, and menus.
- 10457fd: Add landing page components: Navbar (SiteHeader), Footer, and Hero with layout variants, responsive mobile drawer, and CTA slots.
- 6e23ed0: Add lightweight i18n locale injection context with default zh-CN/en-US messages, adapt Pagination, EmptyState, DataTable, FileUpload, and TreeView to consume contextual translations, and document usage in Playground.
- cb1828a: Add highlight-variant customization, active selection badges, asynchronous child node loading, multi-selection mode, drag-and-drop reordering, and icon/label slots to TreeView.
- 8382379: Add collapsible desktop sidebars, mobile menu trigger slots, and content width conventions to AppShell. Document responsive Sheet navigation and AppShell, Sidebar, and NavigationMenu responsibilities.
- 407951c: Add a configurable theme system with system color mode, palettes, density, radius, shadows, persistent preferences, and hydration-safe Nuxt initialization. Publish layered primitive and semantic CSS design tokens for consistent component styling.

### Patch Changes

- ef36708: Enhance DataTable with controlled sorting, pagination, selection, column visibility, and loading, empty, and error states.
- 044917a: Add TreeView for accessible resource, directory, and permission hierarchies with selection, expansion, and cascaded checkbox states.
- 62cf1b5: Expand i18n localization coverage across components (Select, Combobox, MultiSelect, DatePicker, DateRangePicker, CodeBlock, Editable, TagInput, AlertDialog, DataTable) and eliminate hardcoded Chinese fallbacks.
- e0be157: Add Sheet, a directional drawer for console details and secondary actions.
- 30b131f: Add Timeline for operational logs and change history with status markers, actor metadata, and customization slots.
- 39f3ac9: Add DatePicker and DateRangePicker with stable local date values and range presets.
- b3a472f: Match code block surfaces and syntax highlighting to the active light or dark theme.
- 4299b51: Fix Dialog trigger slot handling, DataTable fallback for empty or undefined rows, TagInput IME composition behavior, Nuxt module type prefix, and package externalization.
- 93d285e: Add the experimental CommandPalette for accessible command navigation in developer tools.
- da38d21: Add AppShell and Sidebar primitives for developer console layouts.
- ad9579b: Add FileUpload with drag-and-drop, validation, upload progress, cancellation, previews, and retry states.
- d3e231c: Add MultiSelect with searchable grouped options, removable selection tags, clearing, and form validation support.
- 6269ae1: Add ResizablePanel for accessible, keyboard-adjustable console workspaces.

## 0.2.0

### Minor Changes

- 1780397: Add a copyable, syntax-highlighted CodeBlock component with file metadata, line numbers, wrapping, scrollable output, and an optional collapsible body (`collapsible` + `v-model:collapsed`).
- 7e97cb0: Add TagInput and change the Nuxt component prefix to Re.
- e2ed65e: Add configurable Progress displays, a top-right Avatar status indicator, and resilient Input prefix layout.

### Patch Changes

- a7b9919: Fix AlertDialog trigger behavior without a controlled open state.
- 4765e22: Improve readability: use red-700 text for the soft error Button to meet WCAG AA contrast, and raise the contrast of the CodeBlock language label, collapse chevron, and line numbers.
- f8e5824: Improve the CollapsiblePanel indicator and uncontrolled open state.
- f8e5824: Improve Input prefix and suffix contrast.
