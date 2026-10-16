---
"@elysola/ui": minor
---

**Breaking:** ReCloud Studio is now Elysola. The package moves from `@recloudstudio/ui` to `@elysola/ui`.

Migration:

- Replace `@recloudstudio/ui` imports and dependencies with `@elysola/ui`.
- Rename the Nuxt module config key `recloudUI` to `elysolaUI`.
- Rename `Recloud*` components to `Elysola*` (for example `RecloudButton` → `ElysolaButton`).
- Rename `recloud-*` CSS classes, custom properties and theme tokens to `elysola-*`.
