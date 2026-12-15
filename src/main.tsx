import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const oldLinks: Record<string, string> = {
  '#vibematch-case-study': '/work/vibematch/#design',
  '#f1-case-study': '/work/f1/',
}
const redirect = oldLinks[window.location.hash]
if (redirect) {
  window.location.replace(redirect)
} else {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
}
