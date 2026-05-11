---
theme: default
title: What Your Agent Doesn't Know About React
info: React fundamentals for the AI-augmented developer
# class: text-center
drawings:
  persist: false
# transition: fade-out
comark: true
duration: 45min
author: Joe Hughes
layout: intro
mermaid:
  theme: dark
---

# What Your Agent Doesn't Know About React

#### React fundamentals for the AI-augmented developer

**Joe Hughes**

<!--
Welcome everyone. This talk is for anyone shipping React with AI agents — which at this point is most of us. Backend engineers, data engineers, PMs, designers. The code works. But it carries patterns that create subtle bugs, performance cliffs, or unmaintainable spaghetti.
-->

---
layout: section
---

# Why this talk?

<!--
Set the stage: this isn't about AI being bad. It's about understanding what the AI is trained on.
-->

---

# The new reality

<v-clicks>

- Backend engineers, data engineers, PMs, and designers are **shipping React via AI agents** — and it works

- But the code carries patterns that look right and create **subtle bugs**, performance cliffs, or unmaintainable spaghetti

- For fullstack folks: a chance to sharpen intuitions you might have stopped questioning

</v-clicks>

<!--
This is happening at EQT Tech right now. People are building real things with AI assistance. That's great! But there's a gap.
-->

---
layout: default
---

# The thesis

React has over a decade of publicly available code, blog posts, and Stack Overflow answers.

<v-click>

**Much of it is outdated or was never good.**

</v-click>

<v-click>

LLMs are trained on that corpus. When your AI agent uses outdated patterns, it's not hallucinating — it's faithfully reproducing advice that was fine in 2019 and is now understood to be wrong.

</v-click>

<!--
This is the key insight. The AI isn't making things up. It's giving you a weighted average of everything ever written about React — including the bad stuff. This talk gives you the mental model to spot that.
-->

---
layout: section
---

# The render model

The foundational mental model needed to understand React

<!--
This is the foundation. Every single issue we'll discuss today is a consequence of this mental model. If you get this section, you get the rest for free.
-->

---

# Your component is a function

Not a class. Not an object with lifecycle methods. A function that React calls **repeatedly**.

<br>

#### Procedural mental model

```mermaid
graph LR
    A["Your code"] -->|"calls"| B["function(input)"]
    B -->|"returns"| A
```

<br>

#### React mental model

```mermaid
graph LR
    A["React"] -->|"calls"| B["Component(props, state)"]
    B --> C["JSX (HTML)"]
    C --> D[User interaction]
    D --> E["Inputs change"]
    E -->|"schedules re-render"| A
```

<!--
Left: what you're used to. A request comes in, a function runs, a response goes out. Done. Right: React. The function runs, produces UI, the user interacts, state changes, the function runs again. And again. And again. You don't control when.
-->

---
clicks: 4
---

# Seeing it in action

```tsx
function Counter() {
  const [count, setCount] = useState(0)

  console.log('Rendering Counter', count)

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  )
}
```

<div class="mt-6 flex gap-6 items-start">

<div class="flex flex-col items-center gap-3">
  <div class="text-sm opacity-60 font-bold">Button</div>
  <div class="relative h-10 w-30">
    <button class="absolute w-full px-4 py-2 rounded border border-main bg-active font-mono text-base cursor-default" v-click.hide="1">Count: 0</button>
    <button class="absolute w-full px-4 py-2 rounded border border-main bg-active font-mono text-base cursor-default" v-click="[1, 2]">Count: 1</button>
    <button class="absolute w-full px-4 py-2 rounded border border-main bg-active font-mono text-base cursor-default" v-click="[2, 3]">Count: 2</button>
    <button class="absolute w-full px-4 py-2 rounded border border-main bg-active font-mono text-base cursor-default" v-click="3">Count: 3</button>
  </div>
</div>

<div class="p-4 rounded bg-active border border-main font-mono text-base flex-1">
  <div class="text-xs opacity-50 mb-2">console</div>
  <div>> Rendering Counter 0</div>
  <div v-click="1">> Rendering Counter 1</div>
  <div v-click="2">> Rendering Counter 2</div>
  <div v-click="3">> Rendering Counter 3</div>
</div>

</div>

<v-click at="4">

<p class="mt-6 text-xl"><strong>Takeaway:</strong> every statement in the function is executed on each render.</p>

</v-click>

<!--
Every single click: the entire function body runs again from the top. Every variable declaration, every object literal, every function definition — recreated. This is the fundamental thing that surprises people from other paradigms.

[click] Click once — Count becomes 1, a new log line appears.

[click] Again — same function, runs again from the top.

[click] One more. Three clicks, three re-renders, three fresh function executions.
-->

---
layout: two-cols-header
---

# The re-rendering cascade

::left::

A component re-renders when:

- Its **own state** changes
- Its **parent** re-renders
- A **context** it consumes changes *(not covering this today)*

::right::

<div class="relative ml-4" style="height: 280px">

<div v-click="[1,2]" class="absolute inset-0">

```mermaid {scale: 1}
graph TD
    App --> Sidebar
    App --> Main["MainContent"]
    Main --> Header
    Main --> ItemList
```

</div>

<div v-click="[2,3]" class="absolute inset-0">

```mermaid {scale: 1}
graph TD
    App --> Sidebar
    App --> Main["MainContent"]
    Main --> Header
    Main --> ItemList
    classDef active fill:#f59e0b,stroke:#d97706,color:#000
    class Main active
```

</div>

<div v-click="3" class="absolute inset-0">

```mermaid {scale: 1}
graph TD
    App --> Sidebar
    App --> Main["MainContent"]
    Main --> Header
    Main --> ItemList
    classDef active fill:#f59e0b,stroke:#d97706,color:#000
    classDef dim fill:#166534,stroke:#16a34a,color:#bbf7d0
    class Main,Header,ItemList active
    class Sidebar dim
```

</div>

</div>

<!--
State changed in MainContent. React re-renders everything below it. Sidebar is unaffected — different branch. This is the reconciliation model. React can't know if children's props changed without actually running the functions.
-->

---
layout: center
---

# **Doesn't the re-rendering <br> cascade kill performance?**

<!--
Let them sit with this for a second. This is exactly what they're thinking. Then flip to the next slide.
-->

---

# Rendering is cheap, committing is expensive

React's update cycle has three steps:

<div class="flex items-stretch justify-center gap-0 mt-10 mb-12">

<div class="px-4 py-8 border-2 border-main rounded-lg text-center flex-1">
<p class="text-xl font-bold text-primary">Trigger</p>
<p class="opacity-70 mt-2 text-base">Own state changed<br>or parent re-rendered</p>
</div>

<div class="flex items-center px-4 text-3xl opacity-40">→</div>

<div class="px-4 py-8 border-2 rounded-lg text-center flex-1 transition-all duration-300" :class="$clicks >= 1 ? 'border-green-500 bg-green-500/10' : 'border-main'">
<p class="text-xl font-bold transition-colors duration-300" :class="$clicks >= 1 ? 'text-green-400' : 'text-primary'">Render</p>
<p class="opacity-70 mt-2 text-base">Call component functions<br><strong>Pure computation, no DOM</strong></p>
</div>

<div class="flex items-center px-4 text-3xl opacity-40">→</div>

<div class="px-4 py-8 border-2 rounded-lg text-center flex-1 transition-all duration-300" :class="$clicks >= 2 ? 'border-red-500 bg-red-500/10' : 'border-main'">
<p class="text-xl font-bold transition-colors duration-300" :class="$clicks >= 2 ? 'text-red-400' : 'text-primary'">Commit</p>
<p class="opacity-70 mt-2 text-base">Diff old vs. new JSX<br>Apply <strong>minimal</strong> DOM updates</p>
</div>

</div>

<v-click at="1" as="div">
<p class="text-xl text-green-400">Rendering calls your component functions and builds a tree of JavaScript objects describing the UI. This step never writes to the browser's DOM.</p>
</v-click>

<v-click at="2" as="div" class="mt-4">
<p class="text-xl text-red-400">Committing diffs that tree against the previous one and applies the minimal set of real DOM mutations. Layout recalculation and repaint happen here, which is where the cost lives.</p>
</v-click>

<!--
"Rendering" is just calling functions and comparing output — it doesn't touch the browser. The commit step applies the minimal necessary DOM changes. This is why the cascade isn't as scary as it sounds: React might re-render ten components but only update two DOM nodes.
-->

---

<!-- TODO clarify this slide a bit -->

# React will call your component whenever it needs to

<div class="text-xl mt-8 leading-relaxed max-w-4xl">

<div class="panel-note">

A **side effect** is any read from or write to something that existed before your function was called. Those don't belong in the render path.

</div>

<v-clicks>

- Same props + same state → same JSX, every time — this is what **pure** means
- Side effects during render break the model — React may call your component twice on purpose

</v-clicks>

</div>

<!--
This is why the cascade from the previous slide is safe: React calling your component ten times is fine if each call is a pure computation. The moment you read from or write to something external during render, you can no longer trust the output — and React can't either.
-->

---

# Three buckets of logic

<div class="grid grid-cols-3 gap-6 mt-8 mb-12">

<div class="p-5 rounded bg-active border-2 border-primary">
<p class="text-xl font-bold text-primary mb-3">Render</p>
<p class="text-base opacity-80 mb-4">Pure computation → JSX</p>
<div class="text-base">

- Filter/sort an array of items
- Concatenate `firstName` + `lastName` into `fullName`
- Format a number as currency

</div>
</div>

<div class="p-5 rounded bg-active border-2 border-amber-600">
<p class="text-xl font-bold text-amber-600 mb-3">Event handler</p>
<p class="text-base opacity-80 mb-4">User did something</p>
<div class="text-base">

- Submit a form
- Delete an item
- Add to cart

</div>
</div>

<div class="p-5 rounded bg-active border-2 border-green-600">
<p class="text-xl font-bold text-green-600 mb-3">Effect</p>
<p class="text-base opacity-80 mb-4">Sync with an external system</p>
<div class="text-base">

- Setup a WebSocket connection
- Start a polling timer
- Subscribe to browser resize events

</div>
</div>

</div>

<v-click>

<p class="text-2xl"><strong>Most bugs come from putting logic in the wrong bucket.</strong></p>

</v-click>

<!--
This is your reference for the rest of the talk. When I say "that's an event handler, not an Effect" — this is what I mean. Keep this mental model.
-->

---
layout: section
---

# useEffect is not onMount

<!--
This is where most AI-generated React code goes wrong. The Effect model is the most misunderstood part of React.
-->

---

# What an Effect actually is

<div class="text-xl mt-8 leading-relaxed max-w-4xl">

Synchronization with something **outside** React:

<v-clicks>

- Browser APIs, timers, fetching data
- It's an **escape hatch**, not the main event
- If your first instinct is `useEffect`, pause

</v-clicks>

</div>

<v-click>

<div class="panel-note mt-8 text-xl">

Most of the time the answer is:

- A **computed value** during render
- An **event handler**
- A **library** that manages the Effect for you

</div>

</v-click>

<!--
Effects are for synchronizing React with something outside its world. Not for "doing stuff when the component loads." That's the lifecycle mental model from class components — it's outdated. The rest of this section teaches you how Effects work so you can recognize when they're actually needed — and more importantly, when they're not.
-->

---

# Dependency arrays and cleanup

<!-- TODO explain reactive values and dependency arrays. Highlight the relevant lines -->

```tsx
function Dashboard({ refreshInterval }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    const id = setInterval(async () => {
      const res = await fetch('/api/data')
      setData(await res.json())
    }, refreshInterval)

    return () => clearInterval(id)
  }, [refreshInterval])

  return <Chart data={data} />
}
```

<div class="mt-5 flex flex-col gap-2">

  <!-- Row 1: refreshInterval = 2000
       axis at top:30px | event labels above at top:4px | time labels below at top:40px
       0s=4% 2s=24% 4s=44% 5s=54% dashed to 90% -->
  <div v-click="1">
    <div class="text-sm font-semibold text-blue-500 mb-1"><code>refreshInterval = 2000</code></div>
    <div class="relative h-14">
      <div class="absolute bg-blue-300" style="top:30px; left:4%; width:50%; height:3px"></div>
      <div v-click="2" class="absolute border-t-2 border-dashed border-blue-200" style="top:31px; left:54%; width:36%"></div>
      <!-- t=0 -->
      <div class="absolute bg-blue-400" style="left:4%; top:24px; width:2px; height:12px"></div>
      <div class="absolute text-sm font-mono text-blue-400" style="left:4%; top:40px; transform:translateX(-50%)">0s</div>
      <!-- t=2 fetch -->
      <div class="absolute text-sm font-semibold text-blue-600" style="left:24%; top:4px; transform:translateX(-50%)">fetch</div>
      <div class="absolute" style="left:24%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div class="absolute text-sm font-mono text-blue-500" style="left:24%; top:40px; transform:translateX(-50%)">2s</div>
      <!-- t=4 fetch -->
      <div class="absolute text-sm font-semibold text-blue-600" style="left:44%; top:4px; transform:translateX(-50%)">fetch</div>
      <div class="absolute" style="left:44%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div class="absolute text-sm font-mono text-blue-500" style="left:44%; top:40px; transform:translateX(-50%)">4s</div>
      <!-- t=5 cleanup -->
      <div v-click="2" class="absolute text-sm font-bold text-red-500" style="left:54%; top:4px; transform:translateX(-50%)">cleanup</div>
      <div v-click="2" class="absolute text-red-500 font-bold" style="left:54%; top:24px; transform:translateX(-50%); line-height:1; font-size:1rem">✗</div>
      <div v-click="2" class="absolute text-sm font-mono text-red-400" style="left:54%; top:40px; transform:translateX(-50%)">5s</div>
    </div>
  </div>

  <!-- Row 2: refreshInterval = 1000
       dashed 0-5s | solid 5-8s | dashed after 8s
       5s=54% 6s=64% 7s=74% 8s=84% -->
  <div v-click="2">
    <div class="text-sm font-semibold text-amber-500 mb-1"><code>refreshInterval = 1000</code></div>
    <div class="relative h-14">
      <div class="absolute border-t-2 border-dashed border-amber-200" style="top:31px; left:4%; width:50%"></div>
      <div class="absolute bg-amber-400" style="top:30px; left:54%; width:30%; height:3px"></div>
      <div v-click="4" class="absolute border-t-2 border-dashed border-amber-200" style="top:31px; left:84%; width:6%"></div>
      <!-- t=0 -->
      <div class="absolute bg-amber-200" style="left:4%; top:26px; width:2px; height:10px"></div>
      <div class="absolute text-sm font-mono text-amber-300" style="left:4%; top:40px; transform:translateX(-50%)">0s</div>
      <!-- t=5 start -->
      <div class="absolute bg-amber-500" style="left:54%; top:24px; width:2px; height:12px"></div>
      <div class="absolute text-sm font-mono text-amber-500" style="left:54%; top:40px; transform:translateX(-50%)">5s</div>
      <!-- t=6 fetch -->
      <div v-click="3" class="absolute text-sm font-semibold text-amber-600" style="left:64%; top:4px; transform:translateX(-50%)">fetch</div>
      <div v-click="3" class="absolute" style="left:64%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div v-click="3" class="absolute text-sm font-mono text-amber-500" style="left:64%; top:40px; transform:translateX(-50%)">6s</div>
      <!-- t=7 fetch -->
      <div v-click="3" class="absolute text-sm font-semibold text-amber-600" style="left:74%; top:4px; transform:translateX(-50%)">fetch</div>
      <div v-click="3" class="absolute" style="left:74%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div v-click="3" class="absolute text-sm font-mono text-amber-500" style="left:74%; top:40px; transform:translateX(-50%)">7s</div>
      <!-- t=8 cleanup (unmount) -->
      <div v-click="4" class="absolute text-sm font-bold text-red-500" style="left:84%; top:-8px; transform:translateX(-50%)">cleanup</div>
      <div v-click="4" class="absolute text-xs text-gray-400" style="left:84%; top:8px; transform:translateX(-50%)">(unmount)</div>
      <div v-click="4" class="absolute text-red-500 font-bold" style="left:84%; top:24px; transform:translateX(-50%); line-height:1; font-size:1rem">✗</div>
      <div v-click="4" class="absolute text-sm font-mono text-red-400" style="left:84%; top:40px; transform:translateX(-50%)">8s</div>
    </div>
  </div>

</div>

<!--
The dependency array isn't "when to run" — it's "what this Effect synchronizes with." Every reactive value used inside must be declared. The cleanup function runs before each re-synchronization AND on unmount. Effects think in start/stop cycles, not mount/unmount.
-->

---

# The `exhaustive-deps` rule

<div class="text-xl mt-6 leading-relaxed">

The `react-hooks/exhaustive-deps` lint rule checks that every reactive value your Effect reads is in the dependency array.

</div>

<div class="-mx-12 grid grid-cols-2 gap-6 mt-6">

<div class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Correct</p>

```tsx
function Dashboard({ refreshInterval }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    const id = setInterval(async () => {
      const res = await fetch('/api/data')
      setData(await res.json())
    }, refreshInterval)

    return () => clearInterval(id)
  }, [refreshInterval])

  return <Chart data={data} />
}
```

</div>

<div v-click class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Incorrect</p>

```tsx
function Dashboard({ refreshInterval }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    const id = setInterval(async () => {
      const res = await fetch('/api/data')
      setData(await res.json())
    }, refreshInterval)

    return () => clearInterval(id)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <Chart data={data} />
}
```

</div>

</div>

<v-click>

<p class="text-xl mt-6">When you see this in AI-generated code, it <strong>almost always</strong> means the data flow is broken and the warning was silenced instead of fixed.</p>

</v-click>

<!--
This is one of the biggest red flags in AI-generated code. The linter is telling you something is wrong. The AI just suppresses it. The timer example from the previous slide: if we left refreshInterval out of the deps, the timer would never restart when the user changes the setting.
-->

---

# You might not need an Effect

## Deriving state? Just compute it.

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ What AI agents write</p>

```tsx
const [first, setFirst] = useState('Jane')
const [last, setLast] = useState('Doe')
const [fullName, setFullName] = useState('')

useEffect(() => {
  setFullName(first + ' ' + last)
}, [first, last])
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Just compute it</p>

```tsx
const [first, setFirst] = useState('Jane')
const [last, setLast] = useState('Doe')

const fullName = first + ' ' + last
```

</div>

</div>

<v-click>

<p class="text-xl mt-6">No Effect. No extra state. No unnecessary re-render.</p>

</v-click>

<!-- TODO add Initializing state from props? -->

<!-- TODO add Responding to a user action? -->

<!--
This is the most common unnecessary Effect. If a value can be derived from existing state or props, just compute it. It runs during render — which is fine, that's what render is for. The Effect version causes an extra render cycle: render with stale fullName, then Effect fires, sets state, triggers another render.
-->

---

# The fetch trap

What it takes to get data fetching right in a `useEffect`:

````md magic-move {lines: true}
```tsx
// Layer 1: What AI agents write
function SearchResults({ query }) {
  const [results, setResults] = useState(null)

  useEffect(() => {
    async function fetchResults() {
      const res = await fetch(`/api/search?q=${query}`)
      const data = await res.json()
      setResults(data)
    }
    fetchResults()
  }, [query])

  return <ResultsList items={results} />
}
```

```tsx
// Layer 2: Add loading and error states
function SearchResults({ query }) {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchResults() {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${query}`)
        const data = await res.json()
        setResults(data)
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [query])
}
```

```tsx
// Layer 3: Fix the race condition
function SearchResults({ query }) {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    async function fetchResults() {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${query}`, {
          signal: controller.signal,
        })
        const data = await res.json()
        setResults(data)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
    return () => controller.abort()
  }, [query])
}
```

```tsx
// The punchline: use a library
function SearchResults({ query }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const res = await fetch(`/api/search?q=${query}`)
      return res.json()
    },
  })

  return <ResultsList items={data} />
}
```
````

<!--
Walk through each layer: naive (no loading, no error, race condition), then add loading/error (tripled state), then fix the race condition with AbortController (20 lines of boilerplate), then the punchline: TanStack Query does all of this in 6 lines PLUS gives you caching, deduplication, background revalidation.
-->

---

# Why TanStack Query?

<div class="text-xl mt-6">

Beyond correctness, you get:

</div>

<v-clicks>

<div class="grid grid-cols-2 gap-6 mt-8">

<div class="p-4 rounded bg-active">
<p class="font-bold text-primary text-lg">Caching</p>
<p class="opacity-80">Navigate away and back — data is instant, no spinner</p>
</div>

<div class="p-4 rounded bg-active">
<p class="font-bold text-primary text-lg">Background revalidation</p>
<p class="opacity-80">Show stale data immediately, refresh behind the scenes</p>
</div>

<div class="p-4 rounded bg-active">
<p class="font-bold text-primary text-lg">Request deduplication</p>
<p class="opacity-80">10 components, same data → 1 fetch</p>
</div>

<div class="p-4 rounded bg-active">
<p class="font-bold text-primary text-lg">Built-in states</p>
<p class="opacity-80">Loading, error, success — no manual useState wiring</p>
</div>

</div>

</v-clicks>

<v-click>

<p class="text-xl mt-8 text-center"><strong>Data fetching is solved infrastructure. Don't hand-roll it in a useEffect.</strong></p>

</v-click>

<!--
This isn't just cleaner code — it's a better user experience. Caching alone is worth the library. The principle: hide the Effect inside a library, expose a clean API. Same thing we'll see with custom hooks.
-->

---
layout: section
---

# useState — less is more

<!--
The AI agent's favourite hook and the source of so much redundant state.
-->

---

# Don't store what you can compute

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Redundant state</p>

```tsx
const [items, setItems] = useState([])
const [selected, setSelected] = useState([])
const [selectedCount, setSelectedCount]
  = useState(0)

useEffect(() => {
  setSelectedCount(selected.length)
}, [selected])
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Derived value</p>

```tsx
const [items, setItems] = useState([])
const [selected, setSelected] = useState([])

const selectedCount = selected.length
```

</div>

</div>

<v-click>

<div class="mt-8 text-xl">

Think of it like **database normalization** — don't store derived data and then pay the cost to keep it in sync.

</div>

</v-click>

<!--
If you can calculate it from existing state or props, don't store it. The analogy to database normalization resonates well with backend/data engineers in the audience.
-->

---

# 🚩 Red flag: a useState per form field

<div class="mt-6">

```tsx
function RegistrationForm() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  // ... 8 onChange handlers below ...
}
```

</div>

<v-click>

<div class="panel-note mt-6 text-xl">
Your AI agent wrote this. Use a form library instead — <strong>TanStack Form</strong>, <strong>React Hook Form</strong>, or even a simple <code>useReducer</code>.
</div>

</v-click>

<!--
You almost never need a useState per field. Form libraries handle validation, dirty tracking, submission, and error states. This wall of boilerplate is a code smell that the AI doesn't recognize.
-->

---
layout: section
---

# You might not need useMemo and useCallback

<!--
The AI's other favourite hooks. Used reflexively, justified never.
-->

---

# What memoization means

<div class="text-2xl mt-12 leading-relaxed max-w-4xl">

**Caching the result of a function so you can skip re-running it when the inputs haven't changed.**

</div>

<v-click>

<div class="text-xl mt-8 leading-relaxed max-w-4xl opacity-80">

That's all `useMemo` and `useCallback` do. React remembers the previous inputs and output, and returns the cached value if inputs are the same.

**It's not free** — React still stores the old value and compares dependencies on every render.

</div>

</v-click>

<!--
One sentence definition. The key insight is that memoization has a cost. Storing values, comparing dependencies. If the thing you're caching is cheaper than the caching overhead, you're making things worse.
-->

---

# useCallback as a band-aid

````md magic-move {lines: true}
```tsx
// Step 1: AI writes this, linter complains
function Settings({ userId, theme }) {
  const savePreference = (key, value) => {
    localStorage.setItem(`${userId}:${key}`, JSON.stringify(value))
  }

  useEffect(() => {
    savePreference('theme', theme)
  }, [theme])
  //    ⚠️ 'savePreference' missing from dependency array
}
```

```tsx
// Step 2: AI "fixes" by wrapping in useCallback
function Settings({ userId, theme }) {
  const savePreference = useCallback((key, value) => {
    localStorage.setItem(`${userId}:${key}`, JSON.stringify(value))
  }, [userId])

  useEffect(() => {
    savePreference('theme', theme)
  }, [theme, savePreference])
  // Linter happy — but Effect now re-runs when userId changes too
}
```

```tsx
// Step 3: The real fix — inline it
function Settings({ userId, theme }) {
  useEffect(() => {
    localStorage.setItem(`${userId}:theme`, JSON.stringify(theme))
  }, [userId, theme])
}
```
````

<v-click>

<p class="text-xl mt-4">When the linter says a function is missing from deps, the answer is usually to <strong>inline it</strong>, not to memoize it.</p>

</v-click>

<!--
Step 1: linter says savePreference is missing. Step 2: AI wraps in useCallback — now you have two dependency arrays to maintain, and a hidden coupling where userId changes trigger the effect too. Step 3: just put the code in the effect. One effect, explicit deps, no useCallback. The userId dependency is now visible and intentional.
-->

---

# The unnecessary useMemo

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Premature memoization</p>

```tsx
const filteredItems = useMemo(() => {
  return items.filter(item =>
    item.name.toLowerCase()
      .includes(searchTerm.toLowerCase())
  )
}, [items, searchTerm])
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Just compute it</p>

```tsx
const filteredItems = items.filter(item =>
  item.name.toLowerCase()
    .includes(searchTerm.toLowerCase())
)
```

</div>

</div>

<v-click>

<div class="mt-8 text-xl">

Filtering 1,000 items takes **< 0.1ms**. The `useMemo` overhead (tracking deps, comparing values, maintaining cache) can exceed the cost of just recomputing.

</div>

</v-click>

<!--
AI agents wrap every .filter() and .map() in useMemo because iterating sounds expensive. It's not. Measure before memoizing. The useMemo overhead itself — storing the old array, comparing dependencies every render — can actually cost more than the filter.
-->

---

# When useMemo earns its keep

<div class="grid grid-cols-2 gap-6 mt-6">

<div>

```tsx
function RenderPrimes({ iterations, multiplier }) {
  const primes = calculatePrimes(
    iterations, multiplier
  )
  return <div>Primes! {primes}</div>
}
```

</div>

<div v-click>

```tsx
function RenderPrimes({ iterations, multiplier }) {
  const primes = useMemo(
    () => calculatePrimes(iterations, multiplier),
    [iterations, multiplier],
  )
  return <div>Primes! {primes}</div>
}
```

</div>

</div>

<v-click>

<div class="mt-8 text-xl">

The function is **genuinely expensive** and you can't make it faster — you can only skip it when inputs haven't changed.

**That's** the one job `useMemo` is for.

</div>

</v-click>

<!--
Here's the contrast. calculatePrimes is actually expensive — maybe 50ms or more. You can't optimize the algorithm further. The only option is to avoid re-running it when the inputs haven't changed. That's when useMemo earns its keep.
-->

---

# The React Compiler

<div class="text-xl mt-8 leading-relaxed max-w-4xl">

<v-clicks>

- A **build-time Babel plugin** that automatically inserts `useMemo` and `useCallback` for you (among many other optimizations)
- You write plain code — the compiler figures out what's safe to cache
- If a component isn't pure (and thus unsafe to memoize), the compiler skips it — adoption is incremental and safe
- Production-ready as of **React 19**, used at Meta
- **Recommendation**: add it to your projects today

</v-clicks>

</div>

<v-click>

<div class="panel-good mt-8 text-xl">
Practical step: update <code>eslint-plugin-react-hooks</code> to the latest version — its new lints align with compiler expectations.
</div>

</v-click>

<!--
This is the endgame for manual memoization. The compiler does it automatically, correctly, and at zero runtime cost. You can remove all your manual useMemo/useCallback calls and let the compiler handle it. But it relies on purity — which is why section 2 matters so much.
-->

---
layout: section
---

# Custom hooks

The abstraction you actually want

<!--
If the last few sections were about what NOT to do, this one is about the positive pattern. The thing that makes React code composable and maintainable.
-->

---

# The composability ladder

```mermaid
graph LR
    E["Elements<br/><small>input, button, form</small>"] -->|"compose into"| C["Components<br/><small>SearchBar, ResultsList</small>"]
    C -->|"compose into"| U["UI<br/><small>Dashboard, App</small>"]

    H1["Built-in hooks<br/><small>useState, useEffect</small>"] -->|"compose into"| H2["Custom hooks<br/><small>useDebounce, useWindowSize</small>"]
    H2 -->|"compose into"| H3["Behavior<br/><small>useSearch, usePolling</small>"]
```

<v-click>

<div class="text-xl mt-8 text-center">

**Components compose UI. Hooks compose logic.**

The composition model is fractal — same principle at every scale.

</div>

</v-click>

<!--
If a component is a function that returns UI, a custom hook is a function that returns behavior. Same nesting, same composition, different axis. You build complex behavior from simple pieces just like you build complex UIs from simple components.
-->

---

# Before: inline wiring

```tsx
function Dashboard() {
  const [width, setWidth] = useState(window.innerWidth)
  const [height, setHeight] = useState(window.innerHeight)
  const [debouncedWidth, setDebouncedWidth] = useState(width)
  const [debouncedHeight, setDebouncedHeight] = useState(height)

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth)
      setHeight(window.innerHeight)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const id = setTimeout(() => setDebouncedWidth(width), 150)
    return () => clearTimeout(id)
  }, [width])

  useEffect(() => {
    const id = setTimeout(() => setDebouncedHeight(height), 150)
    return () => clearTimeout(id)
  }, [height])

  return <div>Viewport: {debouncedWidth}×{debouncedHeight}</div>
}
```

<!--
Four useState calls. Three useEffects. All interleaved in one component. You can't reuse any of this. You can't test any of it in isolation. And the intent — "I want debounced window dimensions" — is buried under mechanism.
-->

---

# After: composed hooks

```tsx
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth, height: window.innerHeight,
  })
  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  return { width: useDebounce(size.width, 150), height: useDebounce(size.height, 150) }
}
```

<v-click>

```tsx
function Dashboard() {
  const { width, height } = useWindowSize()
  return <div>Viewport: {width}×{height}</div>
}
```

</v-click>

<!--
Read it bottom to top: Dashboard calls useWindowSize, which calls useDebounce, which is just useState + useEffect. Hooks all the way down. Each piece is testable, reusable, and its intent is clear from its name. The two Effects are deliberately separate — they synchronize with different things.
-->

---
layout: section
---

# Lean on the platform

Sometimes the best React code is less React code

<!--
Final section. You've spent 40 minutes learning how to use React's tools correctly. The lesson here: sometimes the right answer is to not use them at all.
-->

---
layout: two-cols-header
---

# `<button>` vs `<div onClick>`

::left::

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ What AI agents write</p>

```tsx
<div
  className="btn"
  onClick={handleDelete}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter'
      || e.key === ' ') {
      handleDelete()
    }
  }}
>
  Delete
</div>
```

<p class="text-sm mt-2 opacity-70">6 props to fake a button</p>

</div>

::right::

<div v-click class="panel-good ml-4">
<p class="text-base font-bold text-green-600 mb-2">✅ What you should write</p>

```tsx
<button
  className="btn"
  onClick={handleDelete}
>
  Delete
</button>
```

<p class="text-sm mt-2 opacity-70">2 props. Keyboard, focus, and screen reader support built in.</p>

</div>

<div v-click class="ml-4 mt-6 text-lg">

The correct version is **half the code**.

And the `<div>` version is *still broken*: no long-press, no form submission, assistive tech may not treat it identically.

</div>

<!--
The single most common accessibility failure in AI-generated code. A div with onClick looks like a button but is invisible to keyboards and screen readers. The "fix" is to bolt on role, tabIndex, and onKeyDown — manually reimplementing what button gives you for free. Using the right element isn't extra work. It's less.
-->

---

# `<dialog>` vs the custom modal

````md magic-move {lines: true}
```tsx
// What AI agents write: ~35 lines of hooks
function Modal({ open, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    if (open && ref.current) ref.current.querySelector('button')?.focus()
  }, [open])

  if (!open) return null
  return (
    <div className="backdrop" onClick={onClose}>
      <div ref={ref} className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}
```

```tsx
// With <dialog>: ~12 lines
function Modal({ open, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open) dialog.showModal()
    else dialog.close()
  }, [open])

  return (
    <dialog ref={ref} onClose={onClose}>
      {children}
    </dialog>
  )
}
```
````

<!--
Walk through what vanished: Escape key handling — built into dialog. Focus trapping — built into showModal(). Scroll lock — built into showModal() (marks rest of page inert). Backdrop — built into ::backdrop pseudo-element. Three useEffects, a ref query, scroll lock cleanup, manual backdrop — all gone. The one remaining useEffect synchronizes React state with the imperative showModal/close API — exactly what Effects are for.
-->

---

# What `<dialog>` gives you for free

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

<v-clicks>

- **Escape key** → fires `close` event
- **Focus trapping** → automatic with `showModal()`
- **Scroll lock** → rest of page marked `inert`
- **Backdrop** → `::backdrop` pseudo-element
- **Return focus** → goes back on close

</v-clicks>

</div>

<div v-click class="panel-good p-5">

<p class="text-xl font-bold text-green-600 mb-4">Three Effects deleted.</p>

The one remaining Effect synchronizes React state with the imperative `showModal()`/`close()` API — **exactly** what Effects are for.

<p class="mt-6 text-lg opacity-80">The best custom hook is the one you don't write.</p>

</div>

</div>

<!--
This is the capstone. Everything from sections 3, 4, and 6 collapses into nothing because the platform already solved it. That's the principle: check if the browser gives it to you for free before reaching for React.
-->

---

# 🚩 Platform red flags

<div class="mt-8 text-xl leading-relaxed">

<v-clicks>

- `<div onClick>` or `<span onClick>` instead of `<button>` or `<a>` — no keyboard support, no screen reader announcement

- A modal built from `<div>` + `useState` + multiple `useEffect`s when `<dialog>` handles all of it

- No landmark elements (`<main>`, `<nav>`, `<header>`, `<footer>`) — the entire page is `<div>`s, making screen reader navigation impossible

</v-clicks>

</div>

<!--
Quick summary of the platform smells. These are things to look for in PR review. The AI doesn't know about them because it learned from a decade of div-based code.
-->

---
layout: two-cols-header
---

# PR review checklist

Your takeaway from this talk.

::left::

<v-clicks>

- [ ] `useEffect` that sets derived state?
- [ ] `useEffect` reacting to a user event?
- [ ] Hand-rolled `fetch` in `useEffect`?
- [ ] `eslint-disable-next-line exhaustive-deps`?
- [ ] `useCallback`/`useMemo` without measurable perf problem?
- [ ] Function in `useCallback` that should be inlined?

</v-clicks>

::right::

<v-clicks>

- [ ] Duplicated stateful logic → custom hook?
- [ ] Many `useState` calls for a form?
- [ ] `<div onClick>` instead of `<button>`?
- [ ] Custom modal instead of `<dialog>`?
- [ ] `any` types or `as` casts papering over broken flow?

</v-clicks>

<!--
This is your cheat sheet. Put this somewhere visible when reviewing AI-generated React code. Every item traces back to a section we covered today. Leave this on screen during Q&A.
-->

---

# Resources

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

### Tooling to add today

<v-clicks>

- **`eslint-plugin-react-hooks`** — latest version includes React Compiler lints
- **React Compiler** — automatic memoization, zero runtime cost
- **TanStack Query** — data fetching as solved infrastructure

</v-clicks>

</div>

<div>

### Further reading

<v-clicks>

- [react.dev](https://react.dev) — the official docs are excellent
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Keeping Components Pure](https://react.dev/learn/keeping-components-pure)

</v-clicks>

</div>

</div>

<!--
Three concrete actions: add the eslint plugin, add the compiler, add TanStack Query. The official React docs at react.dev are genuinely great — they were rewritten from scratch in 2023 with hooks-first thinking.
-->

---
layout: center
class: text-center
---

# Questions?

<p class="text-xl mt-8 opacity-60">The PR checklist is on the previous slide — feel free to screenshot it.</p>

<!--
Open floor for questions. Keep the PR checklist slide accessible if someone asks to go back.
-->
