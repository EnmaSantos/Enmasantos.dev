import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { projects } from './src/projects'

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: ['index.html', ...projects.map(({ slug }) => `work/${slug}/index.html`)],
    },
  },
})
