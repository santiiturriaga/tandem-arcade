import { defineConfig } from 'vite'
export default defineConfig({
  base:'./',
  build:{ outDir:'docs', assetsDir:'files', assetsInlineLimit:2048, chunkSizeWarningLimit:630 }
})
