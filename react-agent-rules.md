---
description: React mental model for AI-assisted development
globs: "**/*.tsx, **/*.jsx"
---

# React Rules

## Three buckets of logic

All logic belongs in exactly one of these:

1. **Render** — pure computation that produces JSX (filter an array, format a date, derive a value from props/state).
2. **Event handler** — runs because the user did something (submit form, delete item, add to cart).
3. **Effect** — synchronizes with a system *outside* React (WebSocket, browser API, timer, third-party widget).

Most bugs come from putting logic in the wrong bucket. When in doubt, ask: "Is this responding to a user action?" → event handler. "Is this syncing with something outside React?" → Effect. Otherwise → render.

## useEffect is not onMount

- Effects synchronize with external systems. They are an escape hatch, not the default.
- The dependency array declares which reactive values the Effect synchronizes with.
- Cleanup runs before each re-sync *and* on unmount. Think start/stop, not mount/unmount.
- Never suppress `react-hooks/exhaustive-deps`. If the deps feel wrong, the data flow is wrong — fix the design, not the lint rule.

### You probably don't need an Effect for:

- **Derived state** — if a value can be computed from existing state/props, compute it during render. Do not store it in state and sync it with an Effect.
- **Initializing state from props** — pass the initial value directly to `useState(prop)`.
- **Responding to user actions** — put the logic in the event handler, not in an Effect triggered by a flag.

## Data fetching

Do not hand-roll data fetching in useEffect. Use a data fetching library (the project's established one, or a well-known solution like TanStack Query, SWR, Apollo, or Relay).

## Memoization (useMemo / useCallback)

Do not add `useMemo` or `useCallback` by default. Memoization has a cost: storing old values and comparing dependencies on every render. For cheap operations (filtering a small list, concatenating strings), the overhead exceeds the savings.

Use `useMemo` when a computation is genuinely expensive and you have measured the benefit. Use `useCallback` when a function is a dependency of an Effect or is passed to a memoized child and causes unnecessary re-renders you have measured.

When in doubt: compute it inline, measure, then memoize only if needed.

## Custom hooks

Extract the logic half of a component into custom hooks when appropriate. A custom hook returns **data**, not JSX. Hooks compose behavior the same way components compose UI. Name them after *what they do* (`useWindowSize`, `useDebounce`), not implementation details.

## Use the platform

- **`<button>`** for actions (submit, delete, toggle). Never `<div onClick>` — you lose keyboard support, focus management, and screen reader announcements.
- **`<a href>`** for navigation. Never `<div onClick={() => navigate(...)}>` — you lose right-click, open-in-new-tab, browser history, and URL preview.
- Prefer semantic elements (`<main>`, `<nav>`, `<header>`, `<footer>`, `<section>`) over generic `<div>`s.

---

## Optional: React Compiler

If the project uses React Compiler (stable since October 2025, compatible with React 18+), it handles memoization automatically at build time. In that case:

- Do not add manual `useMemo` or `useCallback` — the compiler inserts them where beneficial.
- Component purity is even more important: the compiler skips components it can't prove are pure.
- Treat manual memoization in new code as a lint warning.
