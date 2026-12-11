# AGENTS.md — Helix Stadium Native Patch AI (`HX_patch_gen`)

## Incremental Edit & Minimal-Context Contract
- **Incremental Edits Only**: Apply surgical edits to existing files. Never output or rewrite full files, and never repeat untouched functions or imports.
- **`SEARCH / REPLACE` Output Format**: When proposing code edits in chat or CLI responses, use exact `SEARCH / REPLACE` blocks with 2-3 unchanged anchor lines above and below:
  ```text
  File: path/to/file.ts
  <<<<<<< SEARCH
  [exact existing lines with 2-3 unchanged anchor lines]
  =======
  [exact replacement lines — complete, zero placeholders]
  >>>>>>> REPLACE
  ```
- **Zero Placeholders**: Never emit `// ... existing code ...`, `/* unchanged */`, or truncated blocks inside `SEARCH` or `REPLACE`.
- **Minimal Input Context (Keep Prompts Small)**:
  - Compiler or runtime error at line `N`: `nl -ba path/to/file.ts | sed -n '45,85p'` + error output
  - Bug in a specific function: `grep -n -C 12 "functionName" path/to/file.ts`
  - Reviewing recent edits: `git diff` (or `git diff -U5`)
  - Multi-turn session on 1-2 files: share the target file once on Turn 1, then exchange `SEARCH / REPLACE` blocks only
- **Verification Command**: End every code change by running (or instructing to run) `npm run check`.

## Project Reference & Verification Gates
- Read `CLAUDE.md` for `.hsp` schema rules (`"rpshnosj"` prefix, left-to-right Split/Merge balance, span-aware `path: 1` placement), 764-model catalog grounding (`lib/server/data/`), and multi-provider / local LLM (`:11434`, `:1234`, `:1235`) behavior.
- Keep `HX_dir_structure.txt` synced whenever root or module files are added or removed.
- `VERSION.txt`, `package.json`, `package-lock.json`, `HX_dir_structure.txt`, and `CHANGELOG.md` auto-bump on `git commit` via `.githooks/pre-commit` (`npm run bump:hook` activates the hook on a fresh clone).
- Never commit `.env.local` or runtime log payloads under `logs/`.
- Run `npm run deps:check` (or `npm run deps:sync` to install/sync via `npm ci`) to keep `node_modules/` aligned with `package-lock.json`.
- Run `npm run check` (`npm run deps:check` + `tsc --noEmit` + `npm run verify` + `npm run replay -- --self-test`) to validate changes.
