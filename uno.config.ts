import { defineConfig } from 'unocss'

export default defineConfig({
  shortcuts: {
    'panel-bad':  'p-4 rounded border-l-4 border-red-400 bg-red-400/5',
    'panel-good': 'p-4 rounded border-l-4 border-green-500 bg-green-500/5',
    'panel-note': 'p-4 rounded border-l-4 border-primary bg-active',
  },
})
