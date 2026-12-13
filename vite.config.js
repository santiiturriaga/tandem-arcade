import { defineConfig } from 'vite'
import { autoPorts } from './tools/auto-ports.js'
export default defineConfig({
  base:'./',
  plugins:[autoPorts()],
  build:{ outDir:'docs', assetsDir:'files', assetsInlineLimit:2048, chunkSizeWarningLimit:630 }
})
