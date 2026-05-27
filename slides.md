---
theme: default
colorSchema: dark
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
magicMoveCopy: false
---

# What Your Agent Doesn't Know About React

#### React fundamentals for the AI-augmented developer

**Joe Hughes**

<!--
Welcome everyone. This talk is for anyone shipping React with agents — which at this point is most of us. Backend engineers, data engineers, PMs, designers. The code works. But it carries patterns that create subtle bugs, performance cliffs, or unmaintainable spaghetti.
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

<div class="mt-12 flex flex-col gap-6 text-xl max-w-3xl">

<v-clicks>

- **Everyone is shipping React**
  <br><span class="opacity-80">Backend engineers, data engineers, PMs, and designers are building frontends with agents — and the code works.</span>

- **But the code is fragile**
  <br><span class="opacity-80">It passes review, passes tests, but six months later **nobody can reason about it**.</span>

- **This talk gives you the tools to reason about React**
  <br><span class="opacity-80">Which patterns to reach for, which to avoid, and why — so you can make those calls yourself, not just trust the agent.</span>

- **For experienced React devs**
  <br><span class="opacity-80">A chance to revisit the fundamentals with fresh eyes and remind you what to look for when you're building with agents.</span>

</v-clicks>

</div>

<!--
This is happening right now. People are building real things with AI assistance. That's great! But there's a gap between "it works" and "it's maintainable." The code looks fine in review because the patterns are familiar — they just happen to be the wrong ones.
-->

---

# The thesis

<div class="relative mt-8 mb-2 mx-8" style="height: 80px">
  <div class="absolute left-0 right-0 top-2 h-0.5 bg-gray-600"></div>
  <div class="absolute left-0 -translate-x-1/2 flex flex-col items-center z-10">
    <div class="w-4 h-4 rounded-full bg-primary"></div>
    <span class="text-sm font-bold mt-2">2013</span>
    <span class="text-xs opacity-70">React released</span>
    <span class="text-xs opacity-50">Class components</span>
  </div>
  <div v-click class="absolute left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
    <div class="w-4 h-4 rounded-full bg-amber-500"></div>
    <span class="text-sm font-bold mt-2">2019</span>
    <span class="text-xs opacity-70">Hooks introduced</span>
  </div>
  <div v-click class="absolute right-0 translate-x-1/2 flex flex-col items-center z-10">
    <div class="w-4 h-4 rounded-full bg-green-500"></div>
    <span class="text-sm font-bold mt-2">2025</span>
    <span class="text-xs opacity-70">React Compiler stable</span>
  </div>
</div>

<v-click>

<div class="panel-note mt-8 text-xl">

Most of the publicly available React code, blog posts, and Stack Overflow answers predate modern React. **Much of it is outdated or was never good to begin with.**

</div>

</v-click>

<v-click>

<p class="mt-6 text-xl">LLMs are trained on that corpus. When your agent uses outdated patterns, it's not hallucinating — it's faithfully reproducing advice that was given a decade ago.</p>

</v-click>

<v-click>

<p class="mt-4 text-xl"><strong>This talk gives you the mental model needed to write maintainable React code.</strong></p>

</v-click>

<!--
The timeline makes the point visually: the majority of the public corpus predates hooks, let alone the compiler. The AI isn't making things up — it's giving you a weighted average of everything ever written about React, including the bad stuff. The closing line answers "why this talk" — you need a mental model the agent doesn't have.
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
Top diagram: what you're used to. You call a function, it returns a result, done. Bottom diagram: React. React calls your function, it produces JSX, the user interacts, inputs change, React calls it again. And again. And again. You don't control when.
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

# Your component must be a pure function

<div class="text-xl mt-8 leading-relaxed max-w-4xl">

<v-click>

- Same props + same state → same JSX, every time — this is what **pure** means

</v-click>
<v-click>

- React will call your component whenever it decides to re-render

</v-click>
<v-click>

<div class="panel-note mt-6">

A **side effect** is any read from or write to something that existed before your function was called.

</div>

</v-click>
<v-click>

- Side effects during render break the model — React can't trust the output if it depends on or mutates something external

</v-click>
<v-click>

- This is why the re-render cascade is safe: ten renders are fine if each one is a pure computation

</v-click>

</div>

<!--
The key insight to land: purity is what makes React's re-rendering model work. If your component touches something external during render — reading from localStorage, writing to a module-level variable, firing an API call — the output becomes unpredictable. React relies on being able to call your function as often as it needs to, and purity is what makes that safe. The natural question becomes: if side effects don't belong in render, where do they go? That's the next slide.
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

<div class="grid grid-cols-[1fr_1fr] gap-6">

<div>

```tsx {all|1|1,11|5,10|all}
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

<div class="text-sm flex flex-col justify-center gap-2">

<div v-click="1">

- **Reactive values**: props, state, and anything derived from them during render

</div>

<div v-click="2">

- **Dependency array**: declares which reactive values the Effect synchronizes with


</div>

<div v-click="3">

- **Cleanup**: runs before each re-sync _and_ on unmount — think start/stop, not mount/unmount

</div>

</div>

</div>

<div class="mt-4 flex flex-col gap-2">

  <!-- Row 1: refreshInterval = 2000 -->
  <div v-click="4">
    <div class="text-sm font-semibold text-blue-500 mb-0"><code>refreshInterval = 2000</code></div>
    <div class="relative h-14">
      <div class="absolute bg-blue-300" style="top:30px; left:4%; width:50%; height:3px"></div>
      <div v-click="5" class="absolute border-t-2 border-dashed border-blue-200" style="top:31px; left:54%; width:36%"></div>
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
      <div v-click="5" class="absolute text-sm font-bold text-red-500" style="left:54%; top:4px; transform:translateX(-50%)">cleanup</div>
      <div v-click="5" class="absolute text-red-500 font-bold" style="left:54%; top:24px; transform:translateX(-50%); line-height:1; font-size:1rem">✗</div>
      <div v-click="5" class="absolute text-sm font-mono text-red-400" style="left:54%; top:40px; transform:translateX(-50%)">5s</div>
    </div>
  </div>

  <!-- Row 2: refreshInterval = 1000 -->
  <div v-click="5">
    <div class="text-sm font-semibold text-amber-500 mb-0"><code>refreshInterval = 1000</code></div>
    <div class="relative h-14">
      <div class="absolute border-t-2 border-dashed border-amber-200" style="top:31px; left:4%; width:50%"></div>
      <div class="absolute bg-amber-400" style="top:30px; left:54%; width:30%; height:3px"></div>
      <div v-click="7" class="absolute border-t-2 border-dashed border-amber-200" style="top:31px; left:84%; width:6%"></div>
      <!-- t=0 -->
      <div class="absolute bg-amber-200" style="left:4%; top:26px; width:2px; height:10px"></div>
      <div class="absolute text-sm font-mono text-amber-300" style="left:4%; top:40px; transform:translateX(-50%)">0s</div>
      <!-- t=5 start -->
      <div class="absolute bg-amber-500" style="left:54%; top:24px; width:2px; height:12px"></div>
      <div class="absolute text-sm font-mono text-amber-500" style="left:54%; top:40px; transform:translateX(-50%)">5s</div>
      <!-- t=6 fetch -->
      <div v-click="6" class="absolute text-sm font-semibold text-amber-600" style="left:64%; top:4px; transform:translateX(-50%)">fetch</div>
      <div v-click="6" class="absolute" style="left:64%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div v-click="6" class="absolute text-sm font-mono text-amber-500" style="left:64%; top:40px; transform:translateX(-50%)">6s</div>
      <!-- t=7 fetch -->
      <div v-click="6" class="absolute text-sm font-semibold text-amber-600" style="left:74%; top:4px; transform:translateX(-50%)">fetch</div>
      <div v-click="6" class="absolute" style="left:74%; top:26px; transform:translateX(-50%); line-height:1; font-size:1rem">⚡</div>
      <div v-click="6" class="absolute text-sm font-mono text-amber-500" style="left:74%; top:40px; transform:translateX(-50%)">7s</div>
      <!-- t=8 cleanup (unmount) -->
      <div v-click="7" class="absolute text-sm font-bold text-red-500" style="left:84%; top:-8px; transform:translateX(-50%)">cleanup</div>
      <div v-click="7" class="absolute text-xs text-gray-400" style="left:84%; top:8px; transform:translateX(-50%)">(unmount)</div>
      <div v-click="7" class="absolute text-red-500 font-bold" style="left:84%; top:24px; transform:translateX(-50%); line-height:1; font-size:1rem">✗</div>
      <div v-click="7" class="absolute text-sm font-mono text-red-400" style="left:84%; top:40px; transform:translateX(-50%)">8s</div>
    </div>
  </div>

</div>

<!--
The dependency array isn't "when to run" — it's "what this Effect synchronizes with." Every reactive value used inside must be declared. The cleanup function runs before each re-synchronization AND on unmount. Effects think in start/stop cycles, not mount/unmount.
-->

---

# useEffect is not onMount: `exhaustive-deps`

The `react-hooks/exhaustive-deps` lint rule checks that every reactive value your Effect reads is in the dependency array.


<div class="-mx-12 grid grid-cols-2 gap-6 mt-6">

<div class="panel-good" v-click>
<p class="text-base font-bold text-green-600 mb-2">✅ Correct</p>

```tsx
useEffect(() => {
  const id = setInterval(async () => {
    const res = await fetch('/api/data')
    setData(await res.json())
  }, refreshInterval)

  return () => clearInterval(id)
}, [refreshInterval])
```

</div>

<div v-click="2" class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Incorrect</p>

````md magic-move {at: 3, duration: 500}
```tsx
useEffect(() => {
  const id = setInterval(async () => {
    const res = await fetch('/api/data')
    setData(await res.json())
  }, refreshInterval)

  return () => clearInterval(id)
}, [])
// ⚠️ ESLint: 'refreshInterval' missing from dependency array
```

```tsx
useEffect(() => {
  const id = setInterval(async () => {
    const res = await fetch('/api/data')
    setData(await res.json())
  }, refreshInterval)

  return () => clearInterval(id)
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [])
```
````

</div>

</div>

<v-click at="4">

When you see this in AI-generated code, it <strong>almost always</strong> means the data flow is broken and the warning was silenced instead of fixed.

</v-click>

<!--
This is one of the biggest red flags in AI-generated code. The linter is telling you something is wrong. The AI just suppresses it. The timer example from the previous slide: if we left refreshInterval out of the deps, the timer would never restart when the user changes the setting.
-->

---
layout: section
---
# You might not need an Effect

<!--
Now that you know how Effects work, let's look at the most common misuses. These are patterns where an Effect is used for something that isn't synchronization with an external system — logic that belongs in the render or event handler bucket instead.
-->

---

# Remember the three buckets?

<div class="grid grid-cols-3 gap-6 mt-8 mb-8">

<div class="p-5 rounded bg-active border-2 border-primary">
<p class="text-xl font-bold text-primary mb-3">Render</p>
<p class="text-base opacity-80">Pure computation → JSX</p>
</div>

<div class="p-5 rounded bg-active border-2 border-amber-600">
<p class="text-xl font-bold text-amber-600 mb-3">Event handler</p>
<p class="text-base opacity-80">User did something</p>
</div>

<div class="p-5 rounded bg-active border-2 border-green-600">
<p class="text-xl font-bold text-green-600 mb-3">Effect</p>
<p class="text-base opacity-80">Sync with an external system</p>
</div>

</div>

<v-click>

Let's look at three examples of logic being put in the wrong bucket.

They all share the same mistake: **logic that belongs in the Render or Event handler bucket, shoved into an Effect.**

</v-click>

<!--
Callback to the three-buckets model from earlier. This frames the next three slides: each one is a case where an Effect is used for something that isn't synchronization with an external system.
-->

---

# 1. Deriving state? Just compute it.

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Derived state</p>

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

- We are not syncing with a system outside of React so useEffect is the wrong tool for the job
- Concatenating the values is not expensive at all
- Updating the state causes an extra render cycle

</v-click>

<!--
This is the most common unnecessary Effect. If a value can be derived from existing state or props, just compute it. It runs during render — which is fine, that's what render is for. The Effect version causes an extra render cycle: render with stale fullName, then Effect fires, sets state, triggers another render.
-->

---

# 2. Initializing state from props? Pass it to `useState`.

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Effect to initialize</p>

```tsx
function EditProfile({ user }) {
  const [name, setName] = useState(null)

  useEffect(() => {
    setName(user.name)
  }, [user.name])

  return <input value={name ?? ''} onChange={…} />
}
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Just use the initial value</p>

```tsx
function EditProfile({ user }) {
  const [name, setName] = useState(user.name)

  return <input value={name} onChange={…} />
}
```

</div>

</div>

<v-click>

- `useState` already accepts an initial value — that's what the argument is for
- The Effect version renders twice. First with `null`, then re-renders with the real value (flash of empty content)
- The correct version only renders once.
- This is render-time configuration, not synchronization with an external system

</v-click>

<!--
This is a very common AI pattern: "set up state first, populate it later" as if initializing a class instance. useState already has a built-in mechanism for initial values. The Effect adds an extra render cycle for no benefit.
-->

---

# 3. Responding to a user action? Use an event handler.

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Effect reacting to a click</p>

```tsx
function ProductPage({ product }) {
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (added) {
      addToCart(product)
    }
  }, [added, product.name])

  return (
    <button onClick={() => setAdded(true)}>
      Add to cart
    </button>
  )
}
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Just do it in the handler</p>

```tsx
function ProductPage({ product }) {
  return (
    <button onClick={() => addToCart(product)}>
      Add to cart
    </button>
  )
}
```

</div>

</div>

<v-click>

- The notification happens because **the user clicked**, not because state changed
- The `added` flag exists only to trigger the Effect — an unnecessary indirection
- The Effect also fires again if `product.name` changes, which is a bug

</v-click>

<!--
This is the "Effect as event handler" anti-pattern. The boolean flag is a Rube Goldberg machine: click sets flag, flag triggers Effect, Effect does the work. Just do the work in the click handler.
-->

---

# So when do you actually need an Effect?

<div class="panel-note mt-8 text-xl">
<i>"useEffect is a React Hook that lets you synchronize a component with an external system"</i>
</div>

<v-click>

<br/>

In this context, <strong>external system</strong> refers to a system that is external to React itself.

Examples of external systems:

- REST APIs
- Websockets
- Browser APIs (timers, resize events, localStorage, etc.)
- DOM APIs (focus, measurements, scroll position, etc.)
- Third-party widgets (Google Maps, YouTube, etc.)
</v-click>

<v-click>

Syncronization with useEffect can sometimes be a bit tricky.

Let's look at an example of what it takes to get data fetching right with useEffect.


</v-click>

<!--
Circle back to the React docs definition. Emphasize that "external system" means external to React, not external to your app. Then transition: even when you do need an Effect for synchronization, doing it correctly by hand is harder than it looks. The data fetching example makes that case.
-->

---

# Data fetching with useEffect

````md magic-move {lines: true, duration: 500}
```tsx
// Layer 1: Naive implementation
function SearchResults({ query }) {
  const [results, setResults] = useState(null)

  useEffect(() => {
    async function fetchResults() {
      const res = await fetch(`/api/search?q=${query}`)
      setResults(await res.json())
    }
    fetchResults()
  }, [query])

  return <ResultsList items={results} />
}
```

```tsx {all|4-5,9-17}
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
        setResults(await res.json())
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

```tsx {all|8,12,16,23}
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
        const res = await fetch(`/api/search?q=${query}`, { signal: controller.signal })
        setResults(await res.json())
        setLoading(false)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err)
          setLoading(false)
        }
      }
    }
    fetchResults()
    return () => controller.abort()
  }, [query])
}
```

```tsx
// Or just let someone else think through the details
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

# Why use a data fetching library?

- Tanstack Query (previously known as react-query)
- Apollo Client & Relay (for GraphQL)
- SWR (Next.js)

<v-click>

Beyond battle-tested implementations, you get:


<div class="grid grid-cols-2 gap-4 mt-2">

<div class="px-4 py-2 rounded bg-active">
<p class="font-bold text-primary text-lg">Caching</p>
<p class="opacity-80">Navigate away and back — data is instant, no spinner</p>
</div>

<div class="px-4 py-2 rounded bg-active">
<p class="font-bold text-primary text-lg">Background revalidation</p>
<p class="opacity-80">Show stale data immediately, refresh behind the scenes</p>
</div>

<div class="px-4 py-2 rounded bg-active">
<p class="font-bold text-primary text-lg">Request deduplication</p>
<p class="opacity-80">10 components, same data → 1 fetch</p>
</div>

<div class="px-4 py-2 rounded bg-active">
<p class="font-bold text-primary text-lg">Built-in states</p>
<p class="opacity-80">Loading, error, success — no manual useState</p>
</div>

</div>

</v-click>

<v-click>

<p class="text-xl mt-8 text-center"><strong>Data fetching is solved infrastructure. Don't hand-roll it in a useEffect.</strong></p>

</v-click>

<!--
This isn't just cleaner code — it's a better user experience. Caching alone is worth the library. The principle: hide the Effect inside a library, expose a clean API. Same thing we'll see with custom hooks.
-->

---
layout: section
---

# You might not need
# useMemo & useCallback

<!--
The AI's other favourite hooks. Used reflexively, justified never.
-->

---

# What is memoization?

<v-click>

<div class="panel-note">
<div class="text-2xl leading-relaxed max-w-4xl">
Caching the result of a computation and only recomputing it when the inputs have changed.
</div>
</div>

</v-click>

<v-click>

That's all `useMemo` and `useCallback` do.

React keeps track of the inputs (specified in the dependency array) and returns the cached output if the inputs haven't changed.

```tsx
function ProductList({ items, id, onSelect }) {
  const sorted = useMemo(() => items.sort(compareFn), [items]);        // useMemo memoizes values, arrays, objects.
  const handleClick = useCallback(() => onSelect(id), [id, onSelect]); // useCallback memoizes functions definitions.
  // ...
}
```

</v-click>

<v-clicks>

Why don't we simply cache everything?

**There's no free lunch**. React has to keep track of your old values and compare the dependencies on every render.

This uses more memory and often takes longer than the computation itself.

</v-clicks>


<!--
One sentence definition. The key insight is that memoization has a cost. Storing values, comparing dependencies. If the thing you're caching is cheaper than the caching overhead, you're making things worse.
-->


---

# The premature useMemo

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Premature memoization</p>

```tsx
const filteredItems = useMemo(() => {
  return items.filter(item =>
    item.name.includes(searchTerm)
  )
}, [items, searchTerm])
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Just compute it</p>

```tsx
const filteredItems = items.filter(item =>
  item.name.includes(searchTerm)
)
```

</div>

</div>

<v-click>

<div class="mt-8 text-xl">

Filtering 1,000 items might take **< 0.1ms**. The `useMemo` overhead (tracking deps, comparing values, maintaining cache) can exceed the cost of just recomputing.

Agents often wrap every `.filter()` and `.map()` in `useMemo` because iterating sounds expensive. It's often not.

</div>

</v-click>

<!--
Agents wrap every .filter() and .map() in useMemo because iterating sounds expensive. It's not. Measure before memoizing. The useMemo overhead itself — storing the old array, comparing dependencies every render — can actually cost more than the filter.
-->

---

# When useMemo earns its keep

<div class="grid grid-cols-2 gap-6 mt-6">

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ Genuinely expensive - blocks re-rendering</p>

```tsx
function RenderPrimes({ iterations, multiplier }) {
  const primes = calculatePrimes(
    iterations, multiplier
  )
  return <div>Primes! {primes}</div>
}
```

</div>

<div v-click class="panel-good">
<p class="text-base font-bold text-green-600 mb-2">✅ Earns its memoization</p>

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

<div class="mt-6 text-xl">

The function is **genuinely expensive** and you can't make it faster — you can only skip it when inputs haven't changed.

</div>

</v-click>

<v-click>

<div class="panel-note mt-4 text-lg">
<p class="font-medium mb-2">Rule of thumb: measure the performance gain from adding the memo.</p>

- Profile the performance first, ideally in a production build, then add `useMemo` and profile again.

- If the performance gain is measureable, keep it. Can't be bothered to do this? Don't add the memo.
</div>

</v-click>

<!--
Here's the contrast. calculatePrimes is actually expensive. You can't optimize the algorithm further. The only option is to avoid re-running it when the inputs haven't changed. That's when useMemo earns its keep.
-->

---

# When useCallback earns its keep

````md magic-move {lines: true}
```tsx
// A polling dashboard — fetchData is recreated every render
function Dashboard({ fetchData, interval }) {
  const poll = async () => {
    const data = await fetchData()
    setData(data)
  }

  useEffect(() => {
    poll()
    const id = setInterval(poll, interval)
    return () => clearInterval(id)
  }, [poll, interval])
  // ⚠️ poll is a new function every render — Effect restarts constantly
}
```

```tsx
// useCallback keeps poll stable between renders
function Dashboard({ fetchData, interval }) {
  const poll = useCallback(async () => {
    const data = await fetchData()
    setData(data)
  }, [fetchData])

  useEffect(() => {
    poll()
    const id = setInterval(poll, interval)
    return () => clearInterval(id)
  }, [poll, interval])
  // ✅ Effect only re-runs when fetchData or interval changes
}
```

```tsx {1,3,6,13}
// useCallback keeps poll stable between renders
function Dashboard({ fetchData, interval }) {
  const poll = useCallback(async () => {
    const data = await fetchData()
    setData(data)
  }, [fetchData])

  useEffect(() => {
    poll()
    const id = setInterval(poll, interval)
    return () => clearInterval(id)
  }, [poll, interval])
  // ✅ Effect only re-runs when fetchData or interval changes
}
```
````

<v-click>

This is the legitimate use case: `poll` is an **Effect dependency** that needs a stable reference.

</v-click>

<!--
This is where useCallback genuinely matters: stabilizing a function used as an Effect dependency. But the fragile chain problem is real — you end up needing to memoize everything upstream, and one unmemoized value anywhere breaks the whole thing. This sets up why the React Compiler is the real answer.
-->

---

# The React Compiler

<div class="text-xl mt-8 leading-relaxed max-w-4xl">

<v-clicks>

- A **build-time Babel plugin** that automatically inserts `useMemo` and `useCallback` for you (among many other optimizations)
- You write plain code, the compiler figures out what's safe to memoize
- If a component isn't pure (and thus unsafe to memoize), the compiler skips it
  - Adoption is incremental and safe
- Production-ready as of **October 2025**
- Compatible with React 18+

</v-clicks>

</div>

<v-click>

<div class="panel-good mt-8 text-xl">
<p class="font-medium mb-2">Recommendation</p>

- Add React Compiler to your projects today
- add ESLint warnings for usages of useMemo/useCallback

</div>
</v-click>

<!--
This is the endgame for manual memoization. The compiler does it automatically, correctly, and at zero runtime cost. You can remove all your manual useMemo/useCallback calls and let the compiler handle it. But it relies on purity — which is why section 2 matters so much.
-->

---
layout: section
---

# Custom hooks

A beautiful abstraction for composable logic

<!--
If the last few sections were about what NOT to do, this one is about the positive pattern. The thing that makes React code composable and maintainable.
-->

---

# What is a custom hook?

<div class="grid grid-cols-2 gap-8 mt-8">

<div>

```tsx
function Component(props) {
  // ─── Logic ─────────────────────
  const [state, setState] = useState(...)

  useEffect(() => {
    // sync with external system...
  }, [...])

  // ─── UI ────────────────────────
  return <div>...</div>
}
```

</div>

<div v-click class="flex flex-col justify-center">

```tsx
// Extract the logic half → reusable custom hook
function useBehavior(args) {
  const [state, setState] = useState(...)
  useEffect(() => { ... }, [...])
  return state  // data, not JSX
}

// Keep the UI half → component
function Component(props) {
  const state = useBehavior(props)
  return <div>...</div>
}
```

</div>

</div>

<v-click>

<div class="panel-note mt-6 text-lg">

A custom hook is the **logic half** of a component, extracted into its own function. Same rules, same render cycle — but it returns **data** instead of JSX.

</div>

</v-click>

<!--
Every component has a logic half (state, effects, derived values) and a UI half (the JSX return). A custom hook is just cutting along that line and giving the top half a name. It follows the exact same rules — called every render, hooks at the top level — it just doesn't return UI.
-->

---

# The composability ladder

<div class="grid grid-cols-1 gap-16 mt-20">

<div class="flex items-center justify-center gap-0">
  <div class="px-4 py-4 border-2 border-main rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-primary">Elements</span>
    <span class="text-sm opacity-80">input, button, form</span>
  </div>
  <div class="px-3 text-sm opacity-70">→ compose →</div>
  <div class="px-4 py-4 border-2 border-main rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-primary">Components</span>
    <span class="text-sm opacity-80">SearchBar, ResultsList</span>
  </div>
  <div class="px-3 text-sm opacity-70">→ compose →</div>
  <div class="px-4 py-4 border-2 border-main rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-primary">UI</span>
    <span class="text-sm opacity-80">Dashboard, App</span>
  </div>
</div>

<div v-click v-motion :initial="{ y: 20, opacity: 0 }" :enter="{ y: 0, opacity: 1 }" class="flex items-center justify-center gap-0">
  <div class="px-4 py-4 border-2 border-green-600 rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-green-400">Built-in hooks</span>
    <span class="text-sm opacity-80">useState, useEffect</span>
  </div>
  <div class="px-3 text-sm opacity-70">→ compose →</div>
  <div class="px-4 py-4 border-2 border-green-600 rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-green-400">Custom hooks</span>
    <span class="text-sm opacity-80">useDebounce, useWindowSize</span>
  </div>
  <div class="px-3 text-sm opacity-70">→ compose →</div>
  <div class="px-4 py-4 border-2 border-green-600 rounded-lg text-center w-52 h-24 flex flex-col items-center justify-center gap-1">
    <span class="font-bold text-green-400">Behavior</span>
    <span class="text-sm opacity-80">useSearch, useDebouncedWindowSize</span>
  </div>
</div>

</div>

<v-click>

<div class="text-xl mt-7 text-center">

**Components compose UI. Hooks compose logic.**

Same principle, applied at every level of abstraction.

</div>

</v-click>

<!--
If a component is a function that returns UI, a custom hook is a function that returns behavior. Same nesting, same composition, different axis. You build complex behavior from simple pieces just like you build complex UIs from simple components.
-->

---

# Before: inline wiring

```tsx
function Dashboard() {
  const [size, setSize] = useState({
    width: window.innerWidth, height: window.innerHeight,
  })
  const [debouncedSize, setDebouncedSize] = useState(size)

  useEffect(() => {
    const handleResize = () =>
      setSize({
        width: window.innerWidth, height: window.innerHeight,
      })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSize(size), 150)
    return () => clearTimeout(id)
  }, [size])

  return <div>Window size: {debouncedSize.width}×{debouncedSize.height}</div>
}
```

<!--
Two useState calls, two useEffects, all inline. You can't reuse any of this. You can't test the debounce or the resize listener in isolation. And the intent — "I want debounced window dimensions" — is buried under mechanism.
-->

---

# After: composed hooks

```tsx
function Dashboard() {
  const { width, height } = useWindowSize()
  return <div>Window size: {width}×{height}</div>
}
```

<div class="grid grid-cols-2 gap-4 mt-4">

<div v-click>

```tsx
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth, height: window.innerHeight
  })
  useEffect(() => {
    const handleResize = () => setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    window.addEventListener('resize', handleResize)
    return () =>
      window.removeEventListener('resize', handleResize)
  }, [])
  return {
    width: useDebounce(size.width, 150),
    height: useDebounce(size.height, 150),
  }
}
```

</div>

<div v-click>

```tsx
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(
      () => setDebounced(value),
      delay,
    )
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
```

</div>

</div>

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

# Elements, buttons, and links

<div class="grid grid-cols-3 gap-6 mt-8 mb-8">

<div class="p-5 rounded bg-active border-2 border-red-500">
<p class="text-xl font-bold text-red-400 mb-3">&lt;div onClick&gt;</p>
<p class="text-base opacity-80 mb-4">A generic element with a click handler</p>
<div class="text-base">

- No keyboard support
- No screen reader announcement
- No focus management
- **Almost never the right choice**

</div>
</div>

<div v-click class="p-5 rounded bg-active border-2 border-amber-600">
<p class="text-xl font-bold text-amber-500 mb-3">&lt;button&gt;</p>
<p class="text-base opacity-80 mb-4">Performs an <strong>action</strong></p>
<div class="text-base">

- Submit a form
- Delete an item
- Toggle a menu
- Open a dialog

</div>
</div>

<div v-click class="p-5 rounded bg-active border-2 border-primary">
<p class="text-xl font-bold text-primary mb-3">&lt;a href&gt;</p>
<p class="text-base opacity-80 mb-4"><strong>Navigates</strong> somewhere</p>
<div class="text-base">

- Go to another page
- Jump to a section
- Open in a new tab
- Works without JavaScript

</div>
</div>

</div>

<v-click>

<p class="text-2xl text-center"><strong>Links go places. Buttons perform actions. Divs do neither.</strong></p>

</v-click>

<v-click>

<p class="mt-4 text-base opacity-70 text-center">Beyond interactive elements: prefer <code>&lt;main&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;header&gt;</code>, <code>&lt;footer&gt;</code> over a generic <code>&lt;div&gt;</code></p>

</v-click>

<!--
Just like putting logic in the right React bucket, putting interactions in the right HTML element avoids entire categories of bugs. The platform gives you keyboard support, screen reader announcements, focus management, and context menus for free — but only if you use the right element.
-->

---
layout: two-cols-header
---

# `<button>` vs `<div onClick>`

::left::

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ What agents write</p>

````md magic-move {duration: 500}
```tsx
<div
  className="btn"
  onClick={handleDelete}
>
  Delete
</div>
```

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
````

<p v-after class="text-sm mt-2 opacity-70">6 props to fake a button</p>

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
layout: two-cols-header
---

# `<a href>` vs `<div onClick>`

::left::

<div class="panel-bad">
<p class="text-base font-bold text-red-500 mb-2">❌ What agents write</p>

````md magic-move {duration: 500}
```tsx
<div
  className="link"
  onClick={() => navigate('/settings')}
>
  Settings
</div>
```

```tsx
<div
  className="link"
  onClick={() => navigate('/settings')}
  role="link"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter') {
      navigate('/settings')
    }
  }}
>
  Settings
</div>
```
````

<p v-after class="text-sm mt-2 opacity-70">No right-click menu. No browser history. No URL on hover.</p>

</div>

::right::

<div v-click class="panel-good ml-4">
<p class="text-base font-bold text-green-600 mb-2">✅ What you should write</p>

```tsx
<a href="/settings">
  Settings
</a>
```

<p class="text-sm mt-2 opacity-70">Right-click menu, open in new tab, browser back button, URL preview — all free.</p>

</div>

<div v-click class="ml-4 mt-6 text-lg">

Can you right-click and open it in a new tab? Does the URL change?

If yes — **it's a link, not a button**.

</div>

<!--
The div-with-navigate pattern breaks the right-click context menu, browser back/forward, URL preview on hover, and "open in new tab" — all things users expect from navigation. The anchor tag provides all of this with zero JavaScript. Styling is not a reason to avoid it: you can make an anchor look like anything with CSS.
-->

---

# Summary and takeaways

<v-clicks>

- **Your component is a function** React calls repeatedly — rendering is cheap, but keep it pure

- **Three buckets**:
  - Render (computation)
  - Event handler (user action)
  - Effect (sync with external system)
  - **Most bugs come from putting the logic into the wrong bucket**

- **useEffect is not onMount**
  - If you're suppressing `exhaustive-deps`, the data flow is broken

- **Don't hand-roll solved problems** — use a data fetching library, let React Compiler handle memoization

- **Custom hooks compose behavior** the same way components compose UI — extract logic, not just JSX

- **Lean on the platform** — links go places, buttons do things, divs do neither. The best React code is often less React code

</v-clicks>

<!--
Each bullet maps to a section we covered. This is your mental model for reviewing AI-generated React code. You don't need to memorize the details — just remember which bucket the logic belongs in, and whether the platform already solves the problem.
-->
