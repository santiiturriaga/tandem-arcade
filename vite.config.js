import { defineConfig } from 'vite'
import { autoPorts } from './tools/auto-ports.js'
export default defineConfig({
  base:'./',
  plugins:[autoPorts()],
  build:{ rollupOptions:{input:['index.html','tour.html']}, outDir:'docs', assetsDir:'files', assetsInlineLimit:2048, chunkSizeWarningLimit:630 }
})
