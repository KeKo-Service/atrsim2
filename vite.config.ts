import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative Pfade, damit die Seite auch in einem Unterverzeichnis läuft.
  base: './',
  plugins: [react()],
})
