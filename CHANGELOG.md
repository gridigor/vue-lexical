# Changelog

## 1.54.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.54.0` and Lexical `0.54.x`. Upstream added and removed no
  entrypoints in this release, so all 60 stay mapped, and no entrypoint this
  library mirrors gained or lost a public symbol.
- `TreeView` time travel freezes the editor through `setEditable` instead of
  writing `contentEditable` onto the root element. The surface renders its
  `contenteditable` attribute, and derives `aria-readonly`, `tabindex` and the
  resolved `role`, from the editor's editable state, so the direct DOM write
  left the editor believing it was editable and let the next render unfreeze a
  historical editor state. Leaving time travel now restores the editable state
  captured on entry rather than assuming editable, so time travel over an
  already read-only editor leaves it read-only, and unmounting the view or
  replacing its `editor` prop mid-travel restores the frozen editor as well.
- `TableOfContentsPlugin` and `useLexicalIsTextContentEmpty` read the editor
  state handed to their update listener through the editor rather than through
  the state alone, so node code called during those reads sees an active editor
  as it does everywhere else.
- `useLexicalSlotRef` is no longer documented as experimental, following
  upstream.
- `useLexicalComposerContext` and `useCollaborationContext` no longer let Vue
  warn about the missing injection before they throw. Used outside their
  provider they still throw the same error, but development builds no longer
  print Vue's vague `injection "Symbol(...)" not found` ahead of it.
- `DraggableBlockPlugin` needed no change: upstream switched its drag and drop
  handlers from `pageY` to `clientY` in this release, which is what this port
  has compared against `getBoundingClientRect()` since it was written.
- Verified all 60 upstream entrypoints, the packed-package consumer, and the
  Vue/Nuxt examples against Lexical 0.54, including a single-instance check of
  the Nuxt client and Nitro server bundles and an SSR smoke test.
- Updated every remaining dependency to its current release and cleared all
  known advisories from the repository, the packed-package consumer and both
  examples. The library itself has no runtime dependency beyond Lexical, Vue
  and Yjs, so none of this changes what a consumer installs.
  - Root tooling moved to Vitest 5, Vite 8.4, oxlint 1.96, oxfmt 0.81,
    Playwright 1.65 and Vue 3.5.47; TypeScript and `vue-tsgo` were already
    current. Vitest 5 needed no configuration change. The advisories that appeared since 1.53.0
    are cleared by raising the `js-beautify` `glob` and `minimatch` overrides
    and pinning `@vitest/browser` to a patched `ws`.
  - The Vue example moved to Vite 8.4, which clears its one high advisory.
    Vite's bundled `shell-quote` carries JSDoc `@import` tags that `vue-tsgo`
    rejects with TS1473, so `vite.config.ts` moved out of the app project and
    into `tsconfig.node.json`, checked with `tsc`. Both files are still
    type-checked, each by the checker that can read it.
  - The Nuxt example moved to Nuxt 4.7, taking it from 29 advisories (6
    critical, 10 high) to none, with `minimatch` and `tar` overridden to
    patched releases. Nitro no longer tolerated `yjs` being inlined while its
    `lib0` dependency stayed external, so `lib0` is inlined with it. The
    typecheck now runs over Nuxt's own generated app, node and server projects
    instead of the combined one, which covers the same files and lets
    `nuxt.config.ts` be checked by `tsc`. Build, static generate, SSR and the
    single-Yjs-instance check all pass.

## 1.53.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.53.0` and Lexical `0.53.x`. Upstream added and removed no
  entrypoints in this release, so all 60 stay mapped, and no entrypoint this
  library mirrors gained or lost a public symbol.
- `ContentEditableElement` no longer defaults `role` to `textbox`. The role is
  now resolved: an editable surface, or a read-only one carrying an accessible
  name through `aria-label`, `aria-labelledby`, or `title`, is still a
  `textbox`, while a read-only surface with no accessible name renders no role
  at all, because an unnamed `role="textbox"` is an accessibility violation on
  its own. When the resolved role is absent, the widget attributes that depend
  on it (`aria-activedescendant`, `aria-autocomplete`, `aria-expanded`,
  `aria-multiline`, `aria-placeholder`, `aria-readonly`, `aria-required`) are
  dropped with it. An explicitly supplied `role` is still authoritative and
  keeps those attributes, read-only included.
- `aria-expanded` on a `combobox` is no longer suppressed while the editor is
  read-only, and the supplied value is passed through rather than coerced, so a
  combobox with no expanded state given now reports `aria-expanded="false"`.
- `AutoEmbedPlugin` accepts `disableMenuFor` to suppress the embed menu where a
  block embed does not belong, such as an inline-only slot. Upstream names this
  prop `$disableMenuFor`; Vue reserves `$`-prefixed names for its instance
  API and refuses to declare such a prop, so the prefix is dropped here. It is
  checked both when the pasted link is read and again after `parseUrl` resolves.
- `AutoEmbedPlugin` now inserts the match captured when the menu opened instead
  of parsing the URL a second time, so `parseUrl` runs once per detected link
  and a config whose result changes between the two calls can no longer insert
  something other than what the menu offered. A link that was removed or
  re-pointed while `parseUrl` was pending no longer opens a menu, and when
  several configs match a URL the last one wins while the configs before it are
  never parsed.
- `TypeaheadMenuPlugin` pairs `onOpen` and `onClose` across an asynchronous
  close. A close whose `onClose` promise is still pending now counts as closed,
  so closing again does not call `onClose` a second time and reopening calls
  `onOpen` again instead of silently skipping it.
- `createCollaborationContext` no longer reads `Math.random()` without a DOM
  and uses the first identity instead. A random identity picked on the server
  differs from the one the browser picks and makes hydration mismatch, and
  prerenderers reject the call outright.
- Verified all 60 upstream entrypoints, the packed-package consumer, and the
  Vue/Nuxt examples against Lexical 0.53, including a single-instance check of
  the Nuxt client and Nitro server bundles and an SSR smoke test.

## 1.52.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.52.0` and Lexical `0.52.x`. Upstream added and removed no
  entrypoints in this release, so all 60 stay mapped, and no entrypoint this
  library mirrors gained or lost a public symbol.
- No Vue port needed changing: every one of the 60 `@lexical/react` development
  builds is byte-identical between 0.51.0 and 0.52.0, and `@lexical/devtools-core`
  is unchanged too. Upstream's work in this release is in `lexical` core,
  `@lexical/utils`, `@lexical/table`, and `@lexical/code-core`, behind APIs this
  library consumes rather than reimplements.
- Upstream removed the long-deprecated `LexicalNode.getCommonAncestor`. Nothing
  in this library used it; applications still calling it should move to
  `$getCommonAncestor` from `lexical` before upgrading.
- Upstream now warns in development builds when `editor.dispatchCommand` is
  called from a read-only context such as `editor.read`, and documents that
  `SELECTION_CHANGE_COMMAND` fires before reconciliation, so the DOM is not
  guaranteed to match the pending selection. Audited every dispatch site and
  read block in this library: all dispatches already run inside an update or a
  command listener, and no plugin here listens for `SELECTION_CHANGE_COMMAND`.
  Application code that positions DOM from that command should read the DOM in
  `$onUpdate(() => editor.read('latest', ...))`.
- Verified all 60 upstream entrypoints, the packed-package consumer, and the
  Vue/Nuxt examples against Lexical 0.52, including a single-instance check of
  the Nuxt client and Nitro server bundles and an SSR smoke test.

## 1.51.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.51.0` and Lexical `0.51.x`. Upstream added and removed no
  entrypoints in this release, so all 60 stay mapped.
- Migrated `DecoratorBlockNode` to Lexical's declarative serialization schema.
  The `format` property is now declared once on `$config().json`, which drives
  `exportJSON`, `updateFromJSON`, and the clone, replacing the three
  hand-written methods. Serialized output is unchanged, and the node now also
  supports the new compact export (`exportJSON(true)`).
- Passed the explicit `extends` that the upstream horizontal-rule base node now
  declares through the Vue subclass's `$config()`.
- `DecoratorBlockNode.setFormat` now returns the writable node rather than the
  receiver, matching upstream. A schema field is read straight off the instance,
  so a chain continuing from a stale reference could otherwise write or export a
  stale value.
- Followed the upstream `SerializedEditorState` change, which is no longer
  generic, in the tree-view content helper.
- Mirrored the upstream deprecation of `LexicalComposer` in favour of
  `LexicalExtensionComposer`, and the deprecation of `HorizontalRuleNode` and
  `$createHorizontalRuleNode` in favour of `HorizontalRuleExtension` from
  `@lexical/extension`. Both remain fully supported in this release.
- Stopped aliasing the `@lexical` scope to a directory in the Vue and Nuxt
  examples. Lexical 0.51 publishes `@lexical/extension` as subpath exports and
  its packages import each other through them, so a directory alias rewrites
  those to bare paths and bypasses the exports map, failing the build. The
  examples now deduplicate instead, which keeps the single Lexical instance the
  packages require. Applications that alias the scope the same way need the
  same change.
- Verified all 60 upstream entrypoints, the packed-package consumer, and the
  Vue/Nuxt examples against Lexical 0.51.

## 1.50.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.50.0` and Lexical `0.50.x`.
- Added the four entrypoints introduced upstream in 0.50, which split shared
  values out of the plugin component modules: `LexicalMenuOption`,
  `LexicalAutoEmbedPluginUtils`, `LexicalTypeaheadMenuPluginUtils`, and
  `LexicalCollaborationContextUtils`. As upstream does, the original modules
  keep re-exporting every symbol that moved, so existing imports are unchanged.
- Mapped the upstream `newContext` factory to the Vue
  `createCollaborationContext` equivalent in the parity audit.
- Each public module is now its own build entry, so every documented subpath
  keeps its full export surface instead of only the exports reachable from the
  package root.
- Verified all 60 upstream entrypoints, the packed-package consumer, and the
  Vue/Nuxt examples against Lexical 0.50.

## 1.49.0

- Starting with this release, the Vue Lexical minor version tracks the supported
  Lexical minor line: `1.49.x` corresponds to Lexical `0.49.x`, `1.50.x` will
  correspond to Lexical `0.50.x`, and so on.
- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.49.0`.
- Migrated the Vue horizontal-rule node to Lexical's `$config()` protocol.
- Adopted the invariant-safe `AnyLexicalCommand` type in the devtools command log.
- Replaced deprecated table-selection shape checks with the merged-cell-aware
  table-map boundary APIs introduced in Lexical 0.49.
- Verified all 56 upstream entrypoints and the Vue/Nuxt examples against the
  Lexical 0.49 built-in node and command changes.

## 1.1.0

- Updated the supported dependency line and complete public API parity baseline
  to `@lexical/react@0.48.0`.
- Added custom Yjs shared-type root names to both collaboration plugins.
- Ported the Lexical 0.48 character-limit fixes for block separators and
  adjacent overflow nodes.
- Made read-only content-editable roots leave the tab order by default while
  preserving an explicitly supplied `tabindex`.
- Prevented native WebKit selection from replacing a mouse-driven table
  selection after the Lexical 0.48 table observer update.
- Added a CI baseline guard so a future Lexical minor release requires an
  explicit compatibility audit even when the existing test suite passes.

## 1.0.0

- Complete Vue mapping for all 56 public `@lexical/react@0.47.0` entrypoints
  and every named public symbol.
- Vue components, composables, scoped slots, emits, and Teleport equivalents
  for the legacy plugin API and Lexical Extension API.
- Rich text, block editing, menus, tables, Yjs collaboration, accessibility,
  developer tools, SSR/hydration, and cross-browser coverage.
- Symbol-level API parity, generated API reference, bundle budgets,
  tree-shaking fixtures, packed-consumer verification, and compatibility CI.
