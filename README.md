# Tabula

A small, Retable-style spreadsheet database built with **React, TypeScript, Redux Toolkit, redux-saga and Bootstrap 5**.

Tables, typed fields and records, with three ways to look at the same data:

- **Grid**: edit cells inline like a spreadsheet. Enter moves down a row, columns sort on click, double-click a header to rename it, and a search (`/`) filters every field.
- **Board**: a kanban view grouped by any single-select field. Drag a card to another lane (or use ← → on a focused card) and the record's value updates.
- **Form**: the view you'd share to collect records. Submitting adds a row.

## Highlights

- **State**: Redux Toolkit slice with typed actions; selectors handle filtering and sorting.
- **Side effects**: redux-saga loads data, debounces autosave (600 ms, `debounce`) and resets data with `takeLatest`. The API is injected into the root saga so it's easy to test.
- **Mock backend**: a localStorage API with simulated latency. Pending edits are flushed on `pagehide` so nothing is lost on reload.
- **How-to guide**: shown once after the opening animation on a first visit, and reopened from the ? button in the sidebar.
- **Undo**: deleting a record shows a toast with Undo, which puts it back where it was.
- **Design**: a custom "marked-up ledger" theme on top of Bootstrap's CSS variables. It uses Bricolage Grotesque and Instrument Sans with tabular numbers, a highlighter accent for the active table, sorted columns and search matches, and a full dark mode.
- **Opening screen**: the logo draws itself, a highlighter swipes across it and the wordmark settles in, then it lifts away to reveal the app.
- **Motion**: framer-motion for row enter/exit, the board cards, the segmented view switch, dialogs and the toast. It respects `prefers-reduced-motion`.
- **Accessibility**: labelled controls, keyboard focus states, Escape to close dialogs and menus, and focus returned after a dialog closes.

## Live demo

Deployed to GitHub Pages on every push to `main`: https://umarmuhammad18.github.io/tabula/

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest: reducer and saga tests
npm run build   # type-check and production build
```

## Structure

```
src/
  api/          mock API and seed data
  store/        slice, sagas, selectors, store factory (+ tests)
  components/   Grid, Board, RecordForm, Header, Sidebar, dialogs, toast
  styles.css    design tokens and component styles
```
