import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

const frames = [
  ['vibe-check', 'Preferences', 'Mood options and the current filter summary'],
  ['swipe', 'Swipe decision', 'A movie card with explicit Skip and Like buttons'],
  ['movie-details', 'Movie details', 'Movie details, ratings and places to watch'],
  ['match-results', 'Shared results', 'Perfect matches listed above near matches'],
].map(([file, label, alt]) => ({ src: '/case-studies/vibematch/' + file + '.png', label, alt }))

export default function Gallery() {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const frame = frames[index]
  const step = (amount: number) => setIndex(i => (i + amount + frames.length) % frames.length)

  return (
    <section id="design">
      <h2>First mobile concepts</h2>
      <p>These early Figma frames show how I made preferences visible, offered buttons alongside swiping and put shared likes first.</p>
      <div className="frames">
        {frames.map(({label, src, alt}, i) => (
          <button key={src} aria-haspopup="dialog" aria-label={'Enlarge ' + label} onClick={event => {
            opener.current = event.currentTarget
            setIndex(i)
            dialog.current?.showModal()
          }}>
            <img loading="lazy" src={src} alt={alt} />
            {label}
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-labelledby="slide-title"
        onClose={() => opener.current?.focus()}
        onClick={event => { if (event.currentTarget === event.target) dialog.current?.close() }}
        onKeyDown={event => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            step(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}>
        <div className="lightbox">
          <button className="dismiss" aria-label="Close gallery" onClick={() => dialog.current?.close()}><X /></button>
          <img src={frame.src} alt={frame.alt} />
          <div className="controls">
            <button aria-label="Previous image" onClick={() => step(-1)}><ChevronLeft /></button>
            <span id="slide-title" aria-live="polite">{frame.label} · {index + 1} / {frames.length}</span>
            <button aria-label="Next image" onClick={() => step(1)}><ChevronRight /></button>
          </div>
        </div>
      </dialog>
      <a className="inline-link" href="https://www.figma.com/design/kJktYujehpxaF0fxFif8ia">Open Figma design ↗</a>
    </section>
  )
}
