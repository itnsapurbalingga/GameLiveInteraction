import react from '@vitejs/plugin-react'
import { cp } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig } from 'vite'

function copyGames() {
  return {
    name: 'copy-game-pages',
    apply: 'build',
    async closeBundle() {
      await cp('game', 'dist/game', {
        recursive: true,
        filter: (src) => {
          const rel = path.relative('game', src)
          if (rel === '') return true // game/ root
          const parts = rel.split(path.sep)
          if (parts.length === 1) return true // game/<slug>/
          const top = parts[1]
          // allow runtime files only; exclude README.md, *.env*, docs, etc.
          return top === 'index.html' || top === 'style.css' ||
                 top === 'src' || top === 'assets'
        },
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), copyGames()],
})