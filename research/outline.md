# What Your AI Agent Doesn't Know About React

**Format:** Lunch & Learn, 50 minutes
**Audience:** Backend/data engineers and PMs/designers writing React via AI agents (primary). Fullstack engineers who haven't revisited fundamentals (secondary).

---

## 1. Why this talk? (2 min)

- The new reality at EQT tech: backend engineers, data engineers, PMs, and designers are shipping React via AI agents — and it works. But the code carries patterns that look right and create subtle bugs, performance cliffs, or unmaintainable spaghetti.
- For fullstack folks: a chance to sharpen intuitions you might have stopped questioning.
- The thesis: **React has ~10 years of publicly available code, blog posts, and Stack Overflow answers. Much of it is outdated or was never good. LLMs are trained on that corpus.** When your AI agent using outdated patterns or reaching for patterns the React team now explicitly discourages, it's not hallucinating — it's faithfully reproducing advice that was considered fine in 2019 and is now understood to be wrong. This talk gives you the mental model to spot that.

---

## 2. The render model — the one thing that explains everything (12 min)

This is the foundation. Everything else in the talk is a consequence of this.

### Your component is a function

Not a class, not an object with lifecycle methods. A function that takes props (and reads state and context) and returns JSX. React calls this function. Then calls it again. And again. Every time state or props change, React re-invokes the function from the top.

> **📊 Diagram (two-cols layout):** Two-panel contrast using Mermaid flowcharts. **Left: "Backend mental model"** — a linear top-to-bottom flow: `Request` → `function()` → `Response` — the function runs once and is done. **Right: "React mental model"** — a loop driven by the framework: `Props/State` → `Component()` → `JSX` → `User interaction` → `State change` → back to `Component()`. The key caption below: *"You don't call your component — React does, repeatedly."* Use `v-click` to reveal the right panel after the left, so the audience absorbs the familiar model first.

> **📊 Code example:** A minimal component with a `console.log('Rendering Counter')` at the top of the function body, a `count` state variable, and a button that increments it. Click the button a few times — the console shows the function re-executing on every single click. *Seeing* this is worth more than any explanation.

### Why this is surprising if you come from other paradigms

If you write a Python function or a Java method, it runs once when called. A React component function runs over and over. Every variable declaration, every object literal, every function definition inside it is recreated on each render. Most other programming models don't work this way. This single fact explains why referential equality matters, why Effects need dependency arrays, and why side effects in the render path break things.

### The component tree and re-rendering cascade

When a component's state changes, React re-renders that component *and all of its children*. Not because the children's props changed — because React doesn't know whether they changed until it runs the functions to find out. That's the reconciliation model.

> **📊 Diagram:** A tree with `App` at the top, branching to `Sidebar` and `MainContent`, which branches to `Header` and `ItemList`. Highlight `MainContent` as the component whose state changed. Then highlight everything below it (Header, ItemList) to show the cascade. `Sidebar` stays unhighlighted — it's unaffected. This sets up why the memoization discussion later matters.

### Rendering is cheap — committing is where it counts

React's update cycle has three steps: **Trigger** (state changed), **Render** (React calls your component functions to compute the new JSX), and **Commit** (React diffs the old and new output and applies the *minimal* necessary DOM changes). "Rendering" is just calling functions and comparing the result — it doesn't touch the browser. This is why the cascade above isn't as scary as it looks: React might re-render ten components but only update two DOM nodes.

> **📊 Diagram:** A horizontal three-step pipeline: **Trigger** ("state changed") → **Render** ("call component functions — pure computation, no DOM") → **Commit** ("diff old vs. new JSX, apply minimal DOM updates"). Highlight that the middle step is cheap and the right step is minimal. This directly sets up why premature memoization (Section 5) is usually unnecessary.

### Purity is the contract

Components must be pure functions of their inputs. Same props + same state → same JSX. Side effects don't belong in the render path. This is the "Rules of React" in one sentence, and it's the assumption the React Compiler relies on. Creating and mutating local variables *during* render is fine — purity means don't touch anything that existed before your function was called.

Quick aside: why Strict Mode double-renders in dev — it's testing your purity assumption. If your component does something different the second time, you have a bug.

### The three buckets of logic

1. **Rendering code** — pure, runs during render
2. **Event handlers** — user-initiated side effects, run when the user does something
3. **Effects** — synchronization with external systems, run after render

Most bugs come from putting logic in the wrong bucket.

> **📊 Diagram:** A simple three-column layout or flowchart. Left column: "Render" (pure computation, returns JSX). Middle column: "Event handler" (user clicked/typed/submitted something). Right column: "Effect" (synchronize with the outside world). Under each column, 2–3 examples of logic that belongs there. This becomes a reference point for the rest of the talk — when you say "that's an event handler, not an Effect," the audience can picture which column you mean.

---

## 3. useEffect is not onMount (12 min)

### What an Effect actually is — and why you should avoid reaching for one

Synchronization with something *outside* React — browser APIs, timers, WebSocket, third-party widget. It's an escape hatch, not the main event. If your first instinct when something needs to "happen" is `useEffect`, pause. Most of the time the answer is a computed value during render, an event handler, or a library that manages the Effect for you. The rest of this section teaches you how Effects work so you can recognize when they're actually needed — and more importantly, when they're not.

### Dependency arrays and cleanup

It's not "when to run" — it's "what this Effect synchronizes with." Every reactive value used inside must be declared. Connect back to Section 2: because your component function re-runs on every render, React needs to know which values your Effect actually cares about so it can decide whether to re-synchronize.

**Primary example: a polling interval with a configurable delay.** A `Dashboard` component receives a `refreshInterval` prop. Inside a `useEffect`, it sets up a `setInterval` that polls for fresh data. The dependency array contains `[refreshInterval]`.

> **📊 Code example (two-cols layout):** Left: the code. Right: a timeline diagram. Walk through the lifecycle with `v-click` steps:
>
> 1. Component renders with `refreshInterval = 5000` → Effect starts a 5-second timer
> 2. User changes the setting to `1000` → component re-renders → **cleanup** clears the old timer → Effect starts a 1-second timer
> 3. Component unmounts → cleanup clears the timer
>
> **Timeline diagram labels:** "start 5s interval" → "clear 5s interval / start 1s interval" → "clear 1s interval (unmount)".

Effects think in start/stop cycles, not mount/unmount. Each render's Effect cleans up the previous one before the new one starts.

**The `exhaustive-deps` lint rule.** The `react-hooks/exhaustive-deps` rule checks that every reactive value your Effect reads is listed in the dependency array. What happens if we leave `refreshInterval` out? The timer never restarts when the user changes the setting — the Effect keeps using a stale value from a previous render. The linter catches this. When you see `// eslint-disable-next-line react-hooks/exhaustive-deps` in AI-generated code, it almost always means the data flow is broken and the warning was silenced instead of fixed (very commonly seen).

### "You might not need an Effect"

- **Deriving state?** Just compute it during render.
- **Responding to a user action?** That's an event handler.
- **Fetching data?** Don't hand-roll it — use a library that manages the Effect for you.

### 🚩 Red flags from AI-generated code

Quick-fire patterns to recognize:

- `useEffect(() => { setFullName(first + ' ' + last) }, [first, last])` — that's not synchronization with an external system, it's derived state. Just compute it: `const fullName = first + ' ' + last`. No Effect, no extra state, fewer renders.

> **📊 Code example (before/after):** Side-by-side or Magic Move. Left: three `useState` calls + the `useEffect` that syncs them. Right: the derived `const` — highlight the lines that disappeared.

- `useState(null)` + `useEffect(() => setValue(props.x), [])` — the initial value *is* the `useState` argument. Just write `useState(props.x)`. No Effect, no extra render, no flash of `null`.

- `// eslint-disable-next-line react-hooks/exhaustive-deps` — you now know why from the timer example. The linter was telling the truth about the data flow; the AI silenced it instead of fixing it.

### The fetch trap - from hand-rolled to production-ready

The most common `useEffect` in AI-generated code is a data fetch. Let's see what it takes to get it right — and why you shouldn't bother. (Use **Shiki Magic Move** to morph between layers.)

> **📊 Layer 1 — The naive version (what AI agents write):**
>
> ```tsx
> const [results, setResults] = useState(null);
>
> useEffect(() => {
>   async function fetchResults() {
>     const res = await fetch(`/api/search?q=${query}`);
>     const data = await res.json();
>     setResults(data);
>   }
>   fetchResults();
> }, [query]);
> ```
>
> Annotate: no loading indicator, no error handling, and a race condition bug we'll get to in a moment.

> **📊 Layer 2 — Add loading and error states:**
>
> ```tsx
> const [results, setResults] = useState(null);
> const [loading, setLoading] = useState(false);
> const [error, setError] = useState(null);
>
> useEffect(() => {
>   async function fetchResults() {
>     setLoading(true);
>     try {
>       const res = await fetch(`/api/search?q=${query}`);
>       const data = await res.json();
>       setResults(data);
>     } catch (err) {
>       setError(err);
>     } finally {
>       setLoading(false);
>     }
>   }
>   fetchResults();
> }, [query]);
> ```
>
> Even basic UX requires tripling your state declarations. Note: the Effect callback itself can't be async (React expects it to return nothing or a cleanup function, not a Promise), hence the inner function. And there's still a bug — type fast and previous requests can resolve out of order, overwriting fresh results with stale ones.

> **📊 Layer 3 — Fix the race condition with cancellation:**
>
> ```tsx
> const [results, setResults] = useState(null);
> const [loading, setLoading] = useState(false);
> const [error, setError] = useState(null);
>
> useEffect(() => {
>   const controller = new AbortController();
>   async function fetchResults() {
>     setLoading(true);
>     try {
>       const res = await fetch(`/api/search?q=${query}`, {
>         signal: controller.signal,
>       });
>       const data = await res.json();
>       setResults(data);
>     } catch (err) {
>       if (err.name !== 'AbortError') setError(err);
>     } finally {
>       setLoading(false);
>     }
>   }
>   fetchResults();
>   return () => controller.abort();
> }, [query]);
> ```
>
> Now it's correct — but it's 3 `useState` calls + 20 lines of Effect, and you still don't have caching, deduplication, retry logic, or background revalidation.

> **📊 Layer 4 — The punchline (Magic Move morph from layer 3):**
>
> ```tsx
> const { data, isLoading, error } = useQuery({
>   queryKey: ['search', query],
>   queryFn: async () => {
>     const res = await fetch(`/api/search?q=${query}`);
>     return res.json();
>   },
> });
> ```
>
> Back to 6 lines. TanStack Query still uses an Effect underneath — but it encapsulates all the complexity so you don't manage it yourself. Caption: *"Data fetching is solved infrastructure. Don't hand-roll it in a useEffect."*
>
> Brief callout of what TanStack Query gives you beyond correctness: **caching** (navigate away and back — data is instant, no loading spinner), **automatic background revalidation** (stale data is shown immediately while fresh data loads behind the scenes), **request deduplication** (ten components requesting the same data result in one fetch), and **built-in loading/error states** without manual `useState` wiring. For the audience, the takeaway is: this isn't just cleaner code, it's a better user experience you'd struggle to build by hand.
>
> This is the same principle we'll see in Section 6: hide the Effect inside a hook, expose a clean API.

---

## 4. useState — less is more (4 min)

### Don't store what you can compute

The AI agent's favourite hook and the source of redundant state. Principle: **if you can calculate it from existing state or props, don't store it.**

> **📊 Code example (before/after):** A component that stores `items`, `selectedItems`, and `selectedItemCount` as three separate `useState` calls, with a `useEffect` that syncs `selectedItemCount` whenever `selectedItems` changes. Then the refactored version: `items` and `selectedItems` in state, `selectedItemCount` is just `selectedItems.length` — a const, no hook. This resonates with data engineers who think in terms of normalization: you're denormalizing your state and then paying the cost to keep it in sync.

### State as a snapshot

Setting state doesn't mutate the variable in *this* render. It schedules a re-render with a new value. This is genuinely counterintuitive — even experienced React developers get bitten by it.

> **📊 Code snippet:** A click handler that calls `setCount(count + 1)` three times in a row. Ask the audience: what's `count` after this runs? Answer: `count + 1`, not `count + 3`. Then show the fix using the updater function: `setCount(prev => prev + 1)`.

### 🚩 Red flag from AI-generated code

A form with 8 `useState` calls — one per field — each wired to an `onChange` handler. Most apps should use a form library (Tanstack Form, React Hook Form) that manages this for you. You almost never need a `useState` per field.

> **📊 Code snippet:** Show just the top of a component with 8 `useState` declarations and their corresponding `onChange` handlers. No need to show the JSX — the wall of boilerplate speaks for itself. Caption: "Your AI agent wrote this. You don't need it."

---

## 5. You might not need useMemo and useCallback (5 min)

### What memoization means

One sentence: **memoization is caching the result of a function so you can skip re-running it when the inputs haven't changed.** That's all `useMemo` and `useCallback` do — React remembers the previous inputs (the dependency array) and the previous output, and returns the cached value if the inputs are the same. It's not free: React still has to store the old value and compare dependencies on every render.

### The pattern AI agents produce

AI agents reflexively wrap every function in `useCallback` and every object in `useMemo`. Connect back to Section 2: because the component function re-runs every render, every inline function and object gets a new reference. That sounds scary, but it's usually *fine* — re-rendering is cheap (just calling functions), and most of the time nothing downstream cares about referential stability.

**Example: `useCallback` as a band-aid for a linter warning.** Demonstrated through a three-step **Shiki Magic Move** progression:

> **📊 Step 1 — AI writes this, linter complains:**
>
> ```tsx
> function Settings({ userId, theme }) {
>   const savePreference = (key, value) => {
>     localStorage.setItem(`${userId}:${key}`, JSON.stringify(value));
>   };
>
>   useEffect(() => {
>     savePreference('theme', theme);
>   }, [theme]);
>   //    ⚠️ 'savePreference' missing from dependency array
> }
> ```

> **📊 Step 2 — AI "fixes" by wrapping in `useCallback`:**
>
> ```tsx
> function Settings({ userId, theme }) {
>   const savePreference = useCallback((key, value) => {
>     localStorage.setItem(`${userId}:${key}`, JSON.stringify(value));
>   }, [userId]);
>
>   useEffect(() => {
>     savePreference('theme', theme);
>   }, [theme, savePreference]);
> }
> ```
>
> Linter is happy, but now the Effect silently re-runs when `userId` changes too (through the `savePreference` reference). Two dependency arrays to maintain, one level of indirection, a cache entry — all for nothing.

> **📊 Step 3 — The real fix: inline the function in the Effect:**
>
> ```tsx
> function Settings({ userId, theme }) {
>   useEffect(() => {
>     localStorage.setItem(`${userId}:theme`, JSON.stringify(theme));
>   }, [userId, theme]);
> }
> ```
>
> One Effect, explicit deps, no `useCallback`. The dependency on `userId` is now visible and intentional rather than hidden behind a memoized function. Punchline: **when the linter says a function is missing from deps, the answer is usually to inline it, not to memoize it.**

### If you can't measure the problem, you don't have one

**Example: the unnecessary `useMemo`.** AI agents wrap every `.filter()` and `.map()` in `useMemo` because iterating a list *sounds* expensive.

> **📊 Code example (before/after):**
>
> ```tsx
> // What AI agents write:
> const filteredItems = useMemo(() => {
>   return items.filter(item =>
>     item.name.toLowerCase().includes(searchTerm.toLowerCase())
>   );
> }, [items, searchTerm]);
> ```
>
> ```tsx
> // What you should write:
> const filteredItems = items.filter(item =>
>   item.name.toLowerCase().includes(searchTerm.toLowerCase())
> );
> ```
>
> Wrap the filter in `console.time` / `console.timeEnd`: filtering 1,000 items takes <0.1ms. The `useMemo` overhead (tracking deps, comparing previous values, maintaining the cache) can exceed the cost of just recomputing.

**When `useMemo` actually earns its keep.** Show the contrast: a computation that's genuinely expensive. (Adapted from [Kent C. Dodds](https://kentcdodds.com/blog/usememo-and-usecallback).)

> **📊 Code example:**
>
> ```tsx
> function RenderPrimes({ iterations, multiplier }) {
>   const primes = calculatePrimes(iterations, multiplier);
>   return <div>Primes! {primes}</div>
> }
> ```
>
> ```tsx
> function RenderPrimes({ iterations, multiplier }) {
>   const primes = useMemo(
>     () => calculatePrimes(iterations, multiplier),
>     [iterations, multiplier],
>   );
>   return <div>Primes! {primes}</div>
> }
> ```
>
> The function is expensive and there's nothing you can do to make it faster — you can only avoid re-running it when the inputs haven't changed. *That's* the one job `useMemo` is for.

### The React Compiler makes this obsolete

The React Compiler is a build-time tool (a Babel plugin) that analyzes your components and **automatically inserts `useMemo` and `useCallback` for you** during compilation. You write plain code with no manual memoization; the compiler figures out what's safe to cache based on the Rules of React (pure components, no render-path side effects).

It's production-ready as of React 19 and already used at Meta. **Recommendation: add it to your projects.** It's a single Babel plugin with zero runtime cost — if something violates the Rules of React, the compiler simply skips that component and moves on, so adoption is incremental and safe. You get free performance wins without changing any code, and you can remove the manual `useMemo`/`useCallback` calls it replaces. Practical step today: update `eslint-plugin-react-hooks` to the latest version — its new lints align with compiler expectations and will surface issues before you enable it.

### 🚩 Red flag from AI-generated code

Every function wrapped in `useCallback`, every object in `useMemo`, with no measurable performance justification. You're paying for caching and getting nothing back. Strip them out unless you can demonstrate a performance problem.

---

## 6. Custom hooks — the abstraction you actually want (3 min)

### Components compose UI. Hooks compose logic.

If a component is a function that returns *UI*, a custom hook is a function that returns *behavior*. And just as you nest `<SearchBar>` inside `<Dashboard>` inside `<App>` to build complex UIs from simple pieces, you compose hooks to build complex behavior from simple pieces. Same principle, different axis.

### The composability ladder

> **📊 Diagram (three levels):**
>
> - **Elements** compose into **markup** (`<input>`, `<button>`, `<form>`)
> - **Components** compose into **UI** (`<SearchBar>`, `<ResultsList>`, `<Dashboard>`)
> - **Hooks** compose into **behavior** (`useDebounce`, `useOnlineStatus`, `useFormInput`)
>
> The composition model is fractal — it works the same way at every scale.

### Before/after: hide the mechanism, expose the intent

A responsive dashboard that needs the window size — but debounced so it doesn't re-render on every pixel during a resize drag. Inline, this is ~20 lines of wiring: state, resize listener, cleanup, a setTimeout, a clearTimeout.

> **📊 Code example (before):**
>
> ```tsx
> function Dashboard() {
>   const [width, setWidth] = useState(window.innerWidth);
>   const [height, setHeight] = useState(window.innerHeight);
>   const [debouncedWidth, setDebouncedWidth] = useState(width);
>   const [debouncedHeight, setDebouncedHeight] = useState(height);
>
>   useEffect(() => {
>     function handleResize() {
>       setWidth(window.innerWidth);
>       setHeight(window.innerHeight);
>     }
>     window.addEventListener('resize', handleResize);
>     return () => window.removeEventListener('resize', handleResize);
>   }, []);
>
>   useEffect(() => {
>     const id = setTimeout(() => setDebouncedWidth(width), 150);
>     return () => clearTimeout(id);
>   }, [width]);
>
>   useEffect(() => {
>     const id = setTimeout(() => setDebouncedHeight(height), 150);
>     return () => clearTimeout(id);
>   }, [height]);
>   return <div>Viewport: {debouncedWidth}×{debouncedHeight}</div>;
> }
> ```

> **📊 Code example (after):**
>
> ```tsx
> function useDebounce(value, delay) {
>   const [debounced, setDebounced] = useState(value);
>   useEffect(() => {
>     const id = setTimeout(() => setDebounced(value), delay);
>     return () => clearTimeout(id);
>   }, [value, delay]);
>   return debounced;
> }
>
> function useWindowSize() {
>   const [size, setSize] = useState({
>     width: window.innerWidth,
>     height: window.innerHeight,
>   });
>   useEffect(() => {
>     function handleResize() {
>       setSize({ width: window.innerWidth, height: window.innerHeight });
>     }
>     window.addEventListener('resize', handleResize);
>     return () => window.removeEventListener('resize', handleResize);
>   }, []);
>   return useDebounce(size, 150);
> }
>
> function Dashboard() {
>   const { width, height } = useWindowSize();
>   return <div>Viewport: {width}×{height}</div>;
> }
> ```
>
> Read it bottom to top: `Dashboard` calls `useWindowSize`, which calls `useDebounce`, which is just `useState` + `useEffect`. Hooks all the way down — no magic at any layer. The output of one feeds into the input of the next.

### One hook per synchronization concern

The two Effects above are deliberately kept separate (not merged into one) because they synchronize with different things. That's the rule: one hook per external system or concern. The call site makes the separation obvious.

---

## 7. Lean on the platform (5 min)

You've spent 40 minutes learning how to use React's tools correctly. The final lesson: sometimes the best React code is less React code. Every `useState`, `useEffect`, and custom hook you *don't* write is a bug that can't happen.

### `<button>` vs `<div onClick>` (1–2 min)

The single most common AI-agent accessibility failure. A `<div onClick>` looks like a button on screen but is invisible to keyboards and screen readers. When someone reports the bug, the AI agent patches it by bolting on `role`, `tabIndex`, and `onKeyDown` — manually reimplementing what `<button>` gives you for free.

> **📊 Code example (two-cols layout, `v-click` the right column):**
>
> **Left — "What AI agents write (then patch):"** A `<div>` with `className="btn"`, `onClick`, `role="button"`, `tabIndex={0}`, and an `onKeyDown` handler that checks for Enter and Space and calls `handleDelete`. Six props to fake a button.
>
> **Right — "What you should write:"** A `<button>` with `className="btn"` and `onClick={handleDelete}`. Two props. Everything the left side bolted on manually — focusability, keyboard activation, screen reader announcement, focus ring — is built in.
>
> Punchline: *the correct version is half the code.* Using the right element isn't extra work — it's less. And the `<div>` version is still broken: it doesn't handle long-press, it doesn't submit forms, and assistive tech may still not treat it identically to a real button.

### `<dialog>` vs the custom modal (2–3 min)

This is the capstone of the talk — everything from Sections 3, 4, and 6 collapsing into nothing because the platform already solved it.

A typical AI-generated modal is a pile of React hooks: `useState` for open/close (Section 4), `useEffect` for escape-key handling (Section 3), `useEffect` for focus trapping (Section 3), `useEffect` for scroll lock (Section 3) — possibly extracted into a `useModal` hook (Section 6). Four hooks to replicate what `<dialog>` gives you with two method calls.

> **📊 Code example (Shiki Magic Move — morph from the custom modal to the `<dialog>` version):**
>
> **Step 1 — "What AI agents write:"** A `Modal` component with `useRef`, three separate `useEffect`s (escape-key listener on `document`, focus-trap query on the modal's children, scroll lock via `document.body.style.overflow`), a conditional `if (!open) return null`, and a two-`<div>` backdrop/content structure with `stopPropagation` to prevent closing when clicking inside. ~35 lines.
>
> **Step 2 — "With `<dialog>`:"** The same `Modal` component, but now it's a single `useEffect` that calls `dialog.showModal()` or `dialog.close()` based on the `open` prop, and returns a `<dialog>` element with an `onClose` handler. ~12 lines.
>
> Walk through what vanished:
>
> - Escape-key handling → **built into `<dialog>`** (fires the `close` event)
> - Focus trapping → **built into `showModal()`** (traps focus automatically, returns focus on close)
> - Scroll lock → **built into `showModal()`** (marks the rest of the page `inert`)
> - Backdrop click → **built into `::backdrop`** pseudo-element + `close` event on light-dismiss
>
> Three `useEffect`s, a ref query, scroll lock cleanup, and a manual backdrop — all gone. One `useEffect` remains to synchronize React state with the imperative `showModal()`/`close()` API, which is *exactly* what Effects are for (Section 3).
>
> Caption: *"The best custom hook is the one you don't write."*

### 🚩 Red flags from AI-generated code

- `<div onClick>` or `<span onClick>` instead of `<button>` or `<a>` — no keyboard support, no screen reader announcement, no focus ring.
- A modal built from `<div>` + `useState` + multiple `useEffect`s for escape/focus/scroll-lock when `<dialog>` handles all of it.
- No landmark elements (`<main>`, `<nav>`, `<header>`, `<footer>`) — the entire page is `<div>`s, making screen reader navigation impossible.

---

## 8. The PR review checklist — your takeaway (2 min)

*This is the closing slide. Leave it on screen during Q&A.*

Everything reconverges. By now the audience understands *why* each of these is a smell:

- [ ] Is there a `useEffect` that sets state derived from props/state? (Section 3 — derived state)
- [ ] Is there a `useEffect` that's really reacting to a user event? (Section 3 — event handlers)
- [ ] Is there a hand-rolled `useEffect` + `fetch` that should use TanStack Query? (Section 3 — the fetch trap)
- [ ] Is there a `// eslint-disable-next-line react-hooks/exhaustive-deps`? (Section 3 — red flags)
- [ ] Is there `useCallback`/`useMemo` without a measurable performance problem? (Section 5)
- [ ] Is there a function wrapped in `useCallback` that should just be inlined into the Effect? (Section 5)
- [ ] Is there duplicated stateful logic that should be a custom hook? (Section 6)
- [ ] Are there many `useState` calls managing a form that a form library should handle? (Section 4)
- [ ] Is there a `<div onClick>` that should be a `<button>`? (Section 7)
- [ ] Is there a custom modal with Effects for escape/focus/scroll-lock that should be a `<dialog>`? (Section 7)

## 9. Resources to set your project up for success

- `eslint-plugin-react-hooks` — enable the full `recommended` preset. The latest version includes React Compiler lints that catch many of the patterns discussed in this talk (setting state during render, mutating props, impure components). It's the automated version of the PR checklist above.
- TODO recommend more eslint rules and agent rules.
- React Compiler — add it to your projects. It's a single Babel plugin with zero runtime cost — if something violates the Rules of React, the compiler simply skips that component and moves on, so adoption is incremental and safe. You get free performance wins without changing any code, and you can remove the manual `useMemo`/`useCallback` calls it replaces. Practical step today: update `eslint-plugin-react-hooks` to the latest version — its new lints align with compiler expectations and will surface issues before you enable it.
- TanStack Query — use it for data fetching. It's a library that manages the Effect for you.

---

*Total: ~45 minutes of content (2 + 12 + 12 + 4 + 5 + 3 + 5 + 2), leaving ~5 minutes for mid-talk questions and buffer.*
