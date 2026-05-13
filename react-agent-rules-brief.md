---
description: React pattern selection
globs: "**/*.tsx, **/*.jsx"
---

# React Rules

## Where does this logic belong?

Before writing logic, classify it:

- **Can it be computed from props/state?** → Compute it during render. No state, no Effect.
- **Is it triggered by a user action?** → Put it in the event handler. No Effect.
- **Does it sync with something outside React?** (WebSocket, timer, browser API, third-party widget) → Effect.

## Effects

- Never suppress `exhaustive-deps`. If the deps feel wrong, redesign the data flow.
- Don't use an Effect to initialize state from props — pass it to `useState(initialValue)`.
- Don't use an Effect + state flag to respond to clicks — do the work in the handler.
- Don't use an Effect to derive state — compute it during render.

## Data fetching

Use the project's data fetching library instead of hand-rolling fetch-in-useEffect. If there's no established library, reach for a well-known one (TanStack Query, SWR, Apollo, Relay).

## Memoization

Don't add `useMemo` or `useCallback` by default. Add them only when you can justify a measured performance gain — not speculatively.

## Custom hooks

When a component has non-trivial logic, extract it into a custom hook that returns data, not JSX. Name it after the behavior (`useWindowSize`), not the mechanism.

## HTML elements

- Actions (submit, delete, toggle) → `<button>`. Never `<div onClick>`.
- Navigation → `<a href>`. Never `<div onClick={() => navigate(...)}>`.
- Prefer semantic elements (`<main>`, `<nav>`, `<header>`, `<footer>`, `<section>`) over `<div>`.

---

## Optional: React Compiler

If the project uses React Compiler: do not add manual `useMemo` or `useCallback`. The compiler handles memoization at build time. Ensure components are pure — the compiler skips components it can't verify.
