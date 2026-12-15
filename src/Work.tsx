import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { contact, dateFix, otherProjects, projects, type Project } from './projects'
import Gallery from './Gallery'

// Red Bull points minus McLaren points after each weekend, including Sprints.
const gap = [-2, -6, -30, -64, -49, -46, -51, -43, -50, -43, -42, -76, -83, -76, -43, -18, -7, 0, 17, 17, 9, 0, 1]

function PointsChart({ label }: { label: string }) {
  const line = gap.map((points, i) => `${26 + i * 20},${102 - points * 1.65}`).join(' ')
  return (
    <svg className="points" viewBox="0 0 492 310" role="img" aria-label={label}>
      <text x="26" y="35" fill="#ebf1ee" fontWeight="600" fontSize="19">Red Bull vs. McLaren</text>
      <text x="26" y="59" fill="#b1c3c5" fontSize="14">Cumulative lead in points</text>
      <path d="M26 102H466 M26 157H466 M26 212H466" stroke="#38505a" strokeDasharray="4 4" />
      <polyline points={line} stroke="#75edc0" fill="none" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="266" cy="238.95" r="5" fill="#ffbc76" />
      <circle cx="466" cy="100.35" r="5" fill="#75edc0" />
      <text x="266" y="267" textAnchor="middle" fill="#ffbc76">Italy −83</text>
      <text x="467" y="55" textAnchor="end" fill="#75edc0">Abu Dhabi +1</text>
    </svg>
  )
}

function Media({ project: p }: { project: Project }) {
  return (
    <figure>
      <div className={'media ' + p.slug}>
        {p.image ? <img loading="lazy" src={p.image} alt={p.alt} /> : <PointsChart label={p.alt} />}
      </div>
      <figcaption>{p.caption}</figcaption>
    </figure>
  )
}

function Links({ project: p, detail = false }: { project: Project, detail?: boolean }) {
  return (
    <div className="project-links">
      {!detail && <a className="inline-link" href={'/work/' + p.slug + '/'}>Case study <ArrowRight /></a>}
      <a className={detail ? 'button primary' : ''} href={p.demo}>{p.action} <ArrowUpRight /></a>
      <a href={contact.github + '/' + p.repository}>Source <ArrowUpRight /></a>
    </div>
  )
}

export function ProjectList() {
  return (
    <section id="projects" className="wrap section">
      <h2>Selected projects</h2>
      <div className="projects">
        {projects.map(p => (
          <article key={p.slug}>
            <a href={'/work/' + p.slug + '/'} aria-label={'Read about ' + p.name}><Media project={p} /></a>
            <div className="project-title">
              <h3><a href={'/work/' + p.slug + '/'}>{p.name}</a></h3>
              <span>{p.category}</span>
            </div>
            <p>{p.intro}</p>
            <div className="stack">{p.stack.join(' · ')}</div>
            <Links project={p} />
          </article>
        ))}
      </div>
      <h3>More projects</h3>
      <div className="more">
        {otherProjects.map(p => (
          <a key={p.name} href={contact.github + '/' + p.repo}>
            <strong>{p.name}</strong><span>{p.description}</span><ArrowUpRight size={18} />
          </a>
        ))}
      </div>
    </section>
  )
}

export function CaseStudy({ project: p }: { project: Project }) {
  return (
    <article className="wrap study">
      <a className="inline-link" href="/#projects"><ArrowLeft /> All projects</a>
      <div className="study-head">
        <div>
          <div className="eyebrow">{p.name} / {p.category}</div>
          <h1>{p.headline}</h1>
          <p>{p.intro}</p>
          <div className="stack">{p.stack.join(' · ')}</div>
          <Links project={p} detail />
        </div>
        <a href={p.image || p.demo} aria-label={p.image ? 'View full-size screenshot' : 'Explore the season report'}>
          <Media project={p} />
        </a>
      </div>
      <div className="story">
        {p.sections.map(([title, body]) => (
          <section key={title}><h2>{title}</h2><p>{body}</p></section>
        ))}
        {p.slug === 'vibematch' && <>
          <a className="inline-link" href={contact.github + '/vibematch/tree/main/mobile'}>iOS and Android guide <ArrowUpRight /></a>
          <Gallery />
        </>}
        {p.slug === 'vitalityvista' && <a className="inline-link" href={dateFix}>See the date correction <ArrowUpRight /></a>}
        {p.slug === 'f1' && <a className="inline-link" href={contact.github + '/f1-race-predictions/tree/main/season-review'}>Review the methods and model <ArrowUpRight /></a>}
        <Links project={p} detail />
      </div>
    </article>
  )
}
