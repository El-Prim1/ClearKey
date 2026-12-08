# ClearKey — Stage 0 Architecture Audit

## Audit scope

- Repository: `El-Prim1/ClearKey`
- Audited ref: `main`
- Baseline commit: `0386d1835f8459235942c2561c9d0df38ef32458`
- Audit branch: `chore/stage-0-audit`
- Branch base: the same commit as `main`
- Audit type: static source inspection; the application was not launched in a browser.

No application source files were modified during this audit. This document is the only intended addition in the audit branch.

## 1. Repository inventory

The recursive Git tree contains exactly five tracked files:

| File | Approximate size / lines | Responsibility |
|---|---:|---|
| `index.html` | 18.9 KB / 320 lines | Entire application markup and UI structure |
| `app.js` | 75.7 KB / 2,144 lines | Application logic, state, API calls, storage, rendering and event handlers |
| `style.css` | 49.4 KB / 2,936 lines | All application styling and responsive rules |
| `AGENT_RULES.md` | 8.9 KB / 214 lines | Coding-agent workflow and engineering constraints |
| `README.md` | 10 bytes | Currently contains only the project heading |

There is no `package.json`, lockfile, build configuration, test directory, automated test configuration, or GitHub Actions workflow in the current repository tree. The application is currently a static HTML/CSS/JavaScript project.

## 2. Runtime entry points and loading

- `index.html` loads `style.css` from the document root.
- `index.html` loads `app.js` using a classic script tag at line 317; it is not currently loaded as an ES module.
- The JavaScript is wrapped in an immediately invoked function expression (IIFE), so its variables and functions are kept inside one closure.
- The HTML contains 75 unique element IDs; no duplicate IDs were found in the static markup.
- The app uses the browser DOM directly and does not depend on a framework.

For GitHub Pages compatibility, the current root-relative file references are not a blocker because the files are at the site root. When files move into subdirectories during migration, references must be updated to relative paths that also work when the repository is published under a project subpath.

## 3. JavaScript responsibility map

All application logic currently resides in `app.js`. The following map groups the existing functions by responsibility. Line numbers refer to the audited baseline commit and will change after edits.

### A. Bootstrap, UI feedback and setup — approximately lines 98–203

- `showToast`
- `showSetupStep`
- `syncSetupFields`
- `persistSetupDismissal`
- `maybeOpenSetupModal`
- `saveSettings`
- `loadSettings`
- `getWordTotal`

Responsibilities:
- toast notifications and setup modal;
- reading and writing settings;
- loading the initial provider configuration;
- setup dismissal state.

### B. Documents and folders — approximately lines 209–402

- `saveDocumentIndex`
- `updateActiveDocumentRecord`
- `renderDocuments`
- `setView`
- `openDocument`
- `createNewDocument`
- `deleteDocument`
- `loadDocuments`

Responsibilities:
- document and folder records;
- active document selection;
- tree rendering;
- creating, opening, renaming and deleting items;
- persistence of the document index.

The document tree is rendered recursively from records with a null `parentId`. Folder expansion is represented by an `expanded` property.

### C. Provider configuration and connectivity — approximately lines 403–675

- `getApiEndpoint`
- `getModelsEndpoint`
- `getProviderErrorMessage`
- `setSetupTestStatus`
- `focusSettingInput`
- `testApiKey`
- `fetchAvailableModels`

Responsibilities:
- validate the configured base URL;
- construct `/models` and other API endpoints;
- test API-key connectivity;
- retrieve the model list;
- display provider and network errors.

The app uses a generic OpenAI-compatible HTTP interface. Provider presets are represented in HTML data attributes; there is no separate provider adapter layer yet.

### D. Prompt construction and response parsing — approximately lines 676–798

- `createSystemPrompt`
- `extractJsonObject`
- `parseSuggestions`

Responsibilities:
- build the writing-review prompt;
- recover a JSON object from model output;
- validate the response schema;
- validate suggestion categories, offsets and exact source substrings;
- skip malformed suggestions rather than applying them.

### E. Editor highlights, suggestion rendering and popup — approximately lines 799–1142

- `appendTextWithBreaks`
- `renderEditorHighlights`
- `clearEditorHighlights`
- `renderSuggestions`
- `resetSuggestions`
- `closeSuggestionPopup`
- `schedulePopupClose`
- `positionSuggestionPopup`
- `createPopupAction`
- `openSuggestionPopup`
- `setCaretAtTextOffset`

Responsibilities:
- render text and suggestion highlights in the contenteditable editor;
- render suggestion cards;
- position and manage the suggestion popup;
- preserve caret position.

### F. Suggestion operations — approximately lines 1143–1237

- `suggestionsOverlap`
- `applySuggestion`
- `ignoreSuggestion`
- `applyAllSuggestions`
- `ignoreAllSuggestions`

Responsibilities:
- validate a suggestion against the current text before applying it;
- adjust offsets of remaining suggestions;
- apply or ignore individual and bulk suggestions.

### G. Usage, cost estimation and automatic checking — approximately lines 1245–1470

- `getTokenPrice`
- `formatTokenCount`
- `updateCostSummary`
- `getUsageCount`
- `recordTokenUsage`
- `scheduleAutoCheck`
- `checkText`

Responsibilities:
- read token usage returned by the provider;
- estimate usage when the provider omits token counts;
- calculate estimated costs;
- debounce automatic checks;
- send chat-completion requests;
- process provider responses and update the editor.

### H. Editor utilities and persistence — approximately lines 1817–1948

- `getEditorText`
- `setStatus`
- `updateCounts`
- `reportStorageError`
- `saveDocument`
- `insertPlainText`
- `copyWithFallback`
- `copyDocument`

Responsibilities:
- normalize editor text;
- update word and character counts;
- save the active document;
- insert plain text and copy content.

### I. Event wiring and application initialization — approximately lines 1471–2144

This section contains most event subscriptions and startup wiring:
- settings form and provider preset events;
- editor input, keyboard, paste and pointer events;
- suggestion and popup actions;
- document navigation and tree actions;
- sidebar state and transitions;
- setup modal navigation;
- initial settings and document loading;
- restoration of the active document;
- periodic and page-hide saves.

There are approximately 53 `addEventListener` registrations in the current script. Event wiring is interleaved with initialization rather than isolated in dedicated feature modules.

## 4. Current application state

The IIFE contains mutable state for the following concerns:

- sidebar transition state and timer;
- storage error reporting flags;
- toast timer;
- active suggestions;
- suggestion popup anchor and close timer;
- auto-check timer and pending/in-progress flags;
- latest token usage and session token total;
- current setup step;
- document collection and active document ID;
- selected folder ID;
- current view;
- fetched model list.

This is not a formal state-management system. Most state is local to the IIFE, while DOM elements are queried and retained near the top of the file.

Migration implication: preserve the current single-instance behavior and initialization order. Do not introduce a state library by default. First identify which state is genuinely shared between modules.

## 5. Persistence audit

All current persistence uses `localStorage`. No `sessionStorage` or IndexedDB usage was found.

| Key | Stored value | Relevant code |
|---|---|---|
| `clearkey.currentDocument` | Active editor text | `saveDocument`, startup restore |
| `clearkey.settings` | JSON object containing base URL, model name and API key | `saveSettings`, `loadSettings` |
| `clearkey.setupDismissed` | Setup modal dismissal flag | setup modal functions |
| `clearkey.documents` | JSON array of document and folder records | document functions |
| `clearkey.activeDocument` | Active document ID | document index functions |
| `clearkey.sidebarCollapsed` | Sidebar collapsed flag | sidebar initialization and events |

### Document record shape observed in the code

File records contain fields including:
- `id`
- `type`
- `name` / `title`
- `parentId`
- `content`
- `updatedAt`
- `wordCount`

Folder records use `type: "folder"`, a `name`, a `parentId`, an `updatedAt` value and an `expanded` flag.

### Persistence observations

1. The API key is stored in plaintext as part of the `clearkey.settings` localStorage object. This keeps it in the browser, but does not protect it from scripts running in the page origin or from access to the browser profile.
2. Active editor text is stored separately from the full document array, duplicating the active document content.
3. `saveDocument` is called by a periodic `setInterval` every 2,000 ms, and again on `pagehide`. This creates repeated localStorage writes even when the content has not changed.
4. The document index and active document ID are written together by `saveDocumentIndex`.
5. The current load mapping in `loadDocuments` does not preserve the folder `expanded` property. A folder's collapsed state can therefore be lost after reload.
6. `selectedFolderId` is kept only in memory and is not persisted.
7. The migration to IndexedDB must preserve the old keys until imported records have been read back and verified.

## 6. AI/API request flow

There are three direct `fetch` call sites:

1. API-key test: GET `/models`.
2. Fetch available models: GET `/models`.
3. Text review: POST `/chat/completions`.

The text-review request includes the selected model, system prompt, user text, low temperature and JSON response format.

Existing safeguards worth preserving:
- remote HTTP URLs are rejected; HTTPS is required except for loopback hosts;
- URL credentials, query parameters and fragments are rejected;
- requests use `credentials: "omit"`;
- requests use `redirect: "error"`;
- requests use `cache: "no-store"`;
- API-key testing and text review use AbortController timeouts;
- provider error responses are parsed and surfaced;
- response JSON and suggestion structure are validated;
- suggestion offsets are checked against the exact source text;
- stale review results are discarded if the editor text changed during the request.

Important deployment constraint: GitHub Pages is static hosting and cannot proxy requests or bypass CORS. Each selected provider must permit browser-origin requests from the deployed site.

Automatic checking waits 1,500 ms after eligible edits. It can issue billable API requests; there is no explicit minimum interval or per-session request cap in the current code. The `pendingAutoCheck` path can run another check after an in-progress request finishes.

## 7. HTML and JavaScript coupling

The HTML defines both:
- sidebar document tree: `#documents-tree`;
- main Documents page grid: `#documents-grid`.

However, the JavaScript variable named `documentsGrid` is bound to `#documents-tree`, and `renderDocuments` writes only to that element. The empty-state variable is also bound to `#sidebar-documents-empty`, not the main page's `#documents-empty`.

This is a concrete selector/markup mismatch to investigate before or during the documents feature extraction. The main Documents page should be browser-tested; static inspection indicates its grid and empty state are not wired to the renderer.

The settings form is physically moved into the sidebar settings container at runtime with `sidebarSettingsContent.append(settingsForm)`. This DOM relocation is part of the current UI behavior and must be accounted for when extracting settings UI.

## 8. CSS audit

- `style.css` contains approximately 2,936 lines and is the only local stylesheet.
- It contains base tokens, layout, editor, suggestion UI, documents, settings, sidebar, modal and responsive rules in one file.
- Responsive breakpoints observed: 960 px, 760 px, 640 px and 370 px; there is also a portrait-specific media query.
- Repeated selector blocks are common. Examples detected by static selector scan include `.workspace` (7 blocks), `.editor-column` (7), `.topbar` (6), and `.workspace-sidebar.is-collapsed` (6).
- The stylesheet uses a small set of CSS custom properties for colors and typography.
- Repeated blocks appear to implement later layout overrides and responsive behavior.

Migration implication: split CSS by moving complete rule blocks while preserving their original order. Do not merge duplicate selectors, normalize specificity or change values during the initial extraction.

## 9. Existing strengths to preserve

- IIFE scope currently avoids leaking application state into the global namespace.
- DOM rendering generally uses `textContent`, text nodes and explicit element creation.
- AI response parsing validates types, categories, ranges and exact source substrings.
- Requests use AbortController in key network paths.
- Network requests omit browser credentials and reject redirects.
- localStorage operations have error handling and user-facing feedback.
- Text review results are discarded if the source text changes while a request is in flight.
- The current application uses native browser APIs and has no framework dependency.

## 10. Issues and risks identified

| Priority | Finding | Evidence / impact | Suggested handling |
|---|---|---|---|
| High | API key is stored in plaintext localStorage | `saveSettings` serializes `apiKey` into `clearkey.settings` | Keep this visible in the security model; decide storage UX separately from module extraction. |
| High | Folder deletion can orphan child records | `deleteDocument` removes only the selected record; children retain the deleted `parentId` and are no longer reachable from the root tree | Decide and test folder deletion semantics before changing document storage. |
| High | Main Documents page renderer is mismatched | Renderer targets sidebar tree and sidebar empty-state IDs, while the main page has separate grid and empty-state IDs | Verify in browser and fix only in a separately approved documents task or stage. |
| Medium | Folder expansion state is dropped on load | `loadDocuments` maps records without copying `expanded` | Preserve the field in any storage adapter/migration. |
| Medium | Active document content is duplicated | Separate current-document key and document-array record | Define a single source of truth during IndexedDB design; include backward-compatible import. |
| Medium | Periodic save writes every two seconds | `setInterval(saveDocument, 2000)` plus event-driven saves | Consider dirty-state/debounced persistence later; do not alter during the initial module move. |
| Medium | Auto-check can generate repeated paid requests | 1.5-second debounce and pending rerun, without a minimum request interval | Define a rate/cost policy separately; preserve current behavior until approved. |
| Medium | CSS cascade is difficult to reason about | Many repeated selector blocks and multiple responsive sections | Split without reordering or consolidation first. |
| Low | README is effectively empty | Contains only the title | Documentation can be addressed separately after architecture stabilizes. |
| Low | No automated tests or build checks | No test files, package manifest or CI workflow in repository tree | Add only lightweight checks when a concrete test strategy is agreed. |

These are static findings. Their exact user-visible impact should be confirmed in a browser before any fix is implemented.

## 11. Dependency and migration map

| Current responsibility | Proposed destination | Notes |
|---|---|---|
| IIFE bootstrap and startup | `js/app.js` | Keep initialization order explicit. |
| Mutable shared state | `js/core/state.js` | Move only genuinely shared state. |
| Cross-feature notifications/events | `js/core/events.js` | Add only where direct imports would create unwanted coupling. |
| Setup, settings form and provider preferences | `js/features/settings/settings.js` | Keep form relocation behavior intact. |
| Provider URL validation and HTTP calls | `js/services/ai/ai-client.js` | Centralize fetch behavior without changing request contract. |
| Provider presets/configuration | `js/services/ai/providers.js` | Avoid inventing provider-specific behavior not present today. |
| Model list and selection | `js/services/ai/models.js` | Preserve current free-form model support. |
| Prompt and response parsing | `js/features/suggestions/parser.js` | Preserve current JSON schema and validation. |
| Editor text, input and selection | `js/features/editor/editor.js`, `selection.js` | Keep contenteditable and caret behavior unchanged. |
| Highlights | `js/features/editor/highlights.js` | Preserve UTF-16 offset behavior. |
| Suggestion cards, popup and actions | `js/features/suggestions/suggestions.js`, `apply.js` | Maintain existing interaction and offset adjustment. |
| Document and folder operations | `js/features/documents/documents.js`, `folders.js`, `document-tree.js` | Resolve orphan and folder-state behavior as a separate decision. |
| localStorage / IndexedDB adapters | `js/storage/*` | Introduce migration only after schema and rollback behavior are specified. |
| Toast, modal and navigation | `js/ui/*` | Extract after feature boundaries are clear. |
| Usage and cost calculations | `js/services/usage/*` | Preserve current estimates and provider usage handling. |

The destination paths are a proposed map, not a requirement to create every file. A module should be created only when it has a clear responsibility and useful separation.

## 12. Baseline and verification status

Completed:
- confirmed repository identity and default branch;
- created `chore/stage-0-audit` from the current `main` commit;
- confirmed the new branch initially points to the same commit as `main`;
- inspected the complete repository tree;
- inspected the HTML, JavaScript, CSS, README and agent rules;
- mapped JavaScript functions, state, event listeners, storage keys and network call sites;
- performed static selector and markup consistency checks.

Not performed:
- application launch in a browser;
- desktop/mobile interaction tests;
- live provider/API requests;
- CORS verification against external providers;
- automated tests or syntax checks, because no test/build setup exists in the repository and no browser runtime was used for this audit.

## 13. Recommended next step

Stage 0 is complete when this audit is reviewed and accepted. Before Stage 1, confirm the target module boundaries and the treatment of the identified document-storage/UI issues. Stage 1 should then perform only the mechanical ES-module extraction, preserving behavior and avoiding unrelated fixes.
