import { defineConfig } from 'unocss'

export default defineConfig({
  shortcuts: {
    'panel-bad':  'px-2 py-1 rounded border-l-4 border-red-400 bg-red-400/5',
    'panel-good': 'px-2 py-1 rounded border-l-4 border-green-500 bg-green-500/5',
    'panel-note': 'px-2 py-1 rounded border-l-4 border-primary bg-active',
  },
})
